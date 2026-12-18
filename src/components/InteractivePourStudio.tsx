import { memo, useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  Award,
  BookOpen,
  Check,
  Coffee,
  Droplets,
  Flame,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  playStudioChime,
  startHoldSound,
  stopHoldSound,
  type PourStudioMode,
} from '../utils/pourStudioAudio';
import { emitToast } from '../utils/toastBus';
import { ScrollTextReveal } from './ScrollTextReveal';

interface EvaluationResult {
  score: number;
  grade: string;
  verdict: string;
  tip: string;
  yieldGrams: number;
  simSeconds: number;
  ratioLabel: string;
  bloomBonus: boolean;
  tone: 'gold' | 'amber' | 'warn';
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const MODE_CONFIG = {
  espresso: {
    label: '9-Bar Espresso Pull',
    shortLabel: 'Espresso Pull',
    dose: 18,
    target: 36,
    sweetMin: 33,
    sweetMax: 39,
    maxGrams: 52,
    idealRatio: '1 : 2.0',
    holdPrompt: 'Hold to Pull 9-Bar Shot',
    holdingLabel: 'Extracting at 9 Bars…',
    instruction:
      'Press & hold continuously as pressure climbs to 9 bar. Release right inside the 33–39 g golden honey window before the stream blondes.',
  },
  v60: {
    label: 'V60 Gooseneck Pour',
    shortLabel: 'V60 Pour-Over',
    dose: 15,
    target: 240,
    sweetMin: 228,
    sweetMax: 252,
    maxGrams: 290,
    idealRatio: '1 : 16.0',
    holdPrompt: 'Hold to Tilt Kettle & Pour',
    holdingLabel: 'Pouring 93°C Golden Spiral…',
    instruction:
      'Pour ~40 g and release briefly to unlock the Golden Bloom bonus, then hold again until you reach the 228–252 g sweet spot.',
  },
} as const;

function evaluateSession(
  mode: PourStudioMode,
  grams: number,
  simSec: number,
  bloomAchieved: boolean
): EvaluationResult {
  const cfg = MODE_CONFIG[mode];
  const ratio = grams / cfg.dose;
  const ratioLabel = `1 : ${ratio.toFixed(1)}`;

  if (mode === 'espresso') {
    const dist = Math.abs(grams - cfg.target);
    let score = Math.max(38, Math.round(100 - dist * 3.1));
    if (grams >= cfg.sweetMin && grams <= cfg.sweetMax) {
      score = Math.min(100, Math.max(93, Math.round(100 - dist * 1.8)));
      return {
        score,
        grade: score >= 98 ? 'Barista Gold Standard' : 'Velvet Sweet Spot',
        verdict: 'Syrupy tiger-stripe crema with balanced dark cacao sweetness and crisp finish.',
        tip: 'Lock this exact yield in — 18 g in, ~36 g out in 27 s is the classic 1:2 espresso benchmark.',
        yieldGrams: grams,
        simSeconds: simSec,
        ratioLabel,
        bloomBonus: false,
        tone: 'gold',
      };
    }
    if (grams < cfg.sweetMin) {
      const isRistretto = grams >= 22;
      return {
        score: isRistretto ? Math.max(76, score) : score,
        grade: isRistretto ? 'Rich Ristretto Pull' : 'Under-Extracted · Sour',
        verdict: isRistretto
          ? 'Dense, syrupy ristretto concentration—intense chocolate body with restrained yield.'
          : 'Stopped too early—acids extracted before caramel sugars could open up.',
        tip: isRistretto
          ? 'Hold ~1.5 s longer next pull for a classic balanced 36 g double espresso.'
          : 'Keep holding smoothly past pre-infusion until the gauge sits steady at 9 bar and hits 36 g.',
        yieldGrams: grams,
        simSeconds: simSec,
        ratioLabel,
        bloomBonus: false,
        tone: isRistretto ? 'amber' : 'warn',
      };
    }
    return {
      score,
      grade: 'Blonded · Over-Extracted',
      verdict: 'Held past the honey phase into pale blonding—dry woody tannins crept into the finish.',
      tip: 'Watch for the stream lightening near 38 g and cut the lever right inside the gold sweet spot.',
      yieldGrams: grams,
      simSeconds: simSec,
      ratioLabel,
      bloomBonus: false,
      tone: 'warn',
    };
  }

  // V60 Pour-Over evaluation
  const dist = Math.abs(grams - cfg.target);
  const baseScore = Math.max(42, Math.round(94 - dist * 0.65));
  const score = Math.min(100, baseScore + (bloomAchieved ? 6 : 0));

  if (grams >= cfg.sweetMin && grams <= cfg.sweetMax) {
    return {
      score: Math.min(100, Math.max(91, score)),
      grade: bloomAchieved ? 'Master Pour-Over · Bloom Perfected' : 'Balanced V60 Extraction',
      verdict: bloomAchieved
        ? 'Clean degassed bloom unlocked floral jasmine clarity, peach sweetness, and tea-like silk.'
        : 'Spot-on 1:16 water ratio with bright clarity and poised body.',
      tip: bloomAchieved
        ? 'Textbook gooseneck pacing—try pausing 30–40 s at 40 g on your real V60 tomorrow morning.'
        : 'Next pour, pause for 1 second around 40–50 g to earn the +6% Golden Bloom precision bonus.',
      yieldGrams: grams,
      simSeconds: simSec,
      ratioLabel,
      bloomBonus: bloomAchieved,
      tone: 'gold',
    };
  }
  if (grams < cfg.sweetMin) {
    return {
      score,
      grade: 'Short Pour · Concentrated',
      verdict: 'Tighter ratio yields a heavier, punchier cup with brighter fruit acidity.',
      tip: 'Hold slightly longer to bring total brew weight smoothly into the 228–252 g sweet spot.',
      yieldGrams: grams,
      simSeconds: simSec,
      ratioLabel,
      bloomBonus: bloomAchieved,
      tone: 'amber',
    };
  }
  return {
    score,
    grade: 'Over-Poured · Diluted',
    verdict: 'Excess water past 255 g thinned out sweetness and pulled faint papery bitterness.',
    tip: 'Ease off the gooseneck right as the scale approaches 240 g for peak aromatic clarity.',
    yieldGrams: grams,
    simSeconds: simSec,
    ratioLabel,
    bloomBonus: bloomAchieved,
    tone: 'warn',
  };
}

export const InteractivePourStudio = memo(function InteractivePourStudio() {
  const uid = useId().replace(/:/g, '');
  const [mode, setMode] = useState<PourStudioMode>('espresso');
  const [holding, setHolding] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [phaseLabel, setPhaseLabel] = useState('Ready on the bar');
  const [bloomBonus, setBloomBonus] = useState(false);
  const [canFinishV60, setCanFinishV60] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [logged, setLogged] = useState(false);

  // Mutable 60fps simulation state (zero per-frame React re-renders!)
  const simRef = useRef({
    holding: false,
    grams: 0,
    simSec: 0,
    tilt: 0, // 0..1
    pressure: 0, // 0..9.2 bar (espresso)
    bloomWindowEntered: false,
    bloomPauseAccum: 0,
    bloomAchieved: false,
    sweetChimePlayed: false,
    lastFrameTs: 0,
    rafId: 0,
    phase: 'ready',
  });

  // Direct DOM/SVG refs for 60fps GPU animation
  const gramsReadoutRef = useRef<HTMLSpanElement>(null);
  const timeReadoutRef = useRef<HTMLSpanElement>(null);
  const metricReadoutRef = useRef<HTMLSpanElement>(null);
  const rulerFillRef = useRef<HTMLDivElement>(null);
  const rulerNeedleRef = useRef<HTMLDivElement>(null);

  // Espresso SVG refs
  const espLeverRef = useRef<SVGGElement>(null);
  const espNeedleRef = useRef<SVGLineElement>(null);
  const espStreamRef = useRef<SVGPathElement>(null);
  const espLiquidRef = useRef<SVGRectElement>(null);
  const espCremaRef = useRef<SVGRectElement>(null);

  // V60 SVG refs
  const v60KettleRef = useRef<SVGGElement>(null);
  const v60StreamRef = useRef<SVGPathElement>(null);
  const v60GroundsRef = useRef<SVGGElement>(null);
  const v60RippleRef = useRef<SVGEllipseElement>(null);
  const v60LiquidRef = useRef<SVGRectElement>(null);
  const v60DripRef = useRef<SVGLineElement>(null);

  const cfg = MODE_CONFIG[mode];

  const paintVisuals = useCallback(
    (activeMode: PourStudioMode) => {
      const s = simRef.current;
      const mCfg = MODE_CONFIG[activeMode];
      const fillRatio = Math.max(0, Math.min(1, s.grams / mCfg.maxGrams));

      if (gramsReadoutRef.current) {
        gramsReadoutRef.current.textContent = `${s.grams.toFixed(1)} g`;
      }
      if (timeReadoutRef.current) {
        timeReadoutRef.current.textContent = `${s.simSec.toFixed(1)} s`;
      }
      if (metricReadoutRef.current) {
        metricReadoutRef.current.textContent =
          activeMode === 'espresso'
            ? `${s.pressure.toFixed(1)} bar`
            : `1 : ${(s.grams / mCfg.dose).toFixed(1)}`;
      }
      if (rulerFillRef.current) {
        rulerFillRef.current.style.transform = `scaleX(${fillRatio.toFixed(4)})`;
      }
      if (rulerNeedleRef.current) {
        rulerNeedleRef.current.style.left = `${(fillRatio * 100).toFixed(2)}%`;
      }

      if (activeMode === 'espresso') {
        const leverDeg = s.tilt * 36;
        if (espLeverRef.current) {
          espLeverRef.current.style.transform = `rotate(${leverDeg.toFixed(1)}deg)`;
        }
        // Gauge sweeps from -120° (0 bar) to +120° (12 bar)
        const gaugeDeg = -120 + (s.pressure / 12) * 240;
        if (espNeedleRef.current) {
          espNeedleRef.current.style.transform = `rotate(${gaugeDeg.toFixed(1)}deg)`;
        }
        const streamActive = s.tilt > 0.25 && s.pressure > 2.2;
        if (espStreamRef.current) {
          espStreamRef.current.style.opacity = streamActive ? '1' : '0';
          espStreamRef.current.style.transform = `scaleY(${streamActive ? 1 : 0.1})`;
          // Color morph: dark espresso -> honey tiger-stripe -> pale blonding
          const color =
            s.grams > 41
              ? '#E3C388'
              : s.grams > 16
                ? '#B9752F'
                : '#3B1B0C';
          espStreamRef.current.setAttribute('stroke', color);
        }
        const cupFill = Math.min(1, s.grams / 48);
        if (espLiquidRef.current) {
          espLiquidRef.current.style.transform = `scaleY(${Math.max(0.02, cupFill).toFixed(3)})`;
          espLiquidRef.current.style.opacity = s.grams > 0.3 ? '1' : '0';
        }
        if (espCremaRef.current) {
          const cremaY = -cupFill * 52;
          espCremaRef.current.style.transform = `translateY(${cremaY.toFixed(1)}px)`;
          espCremaRef.current.style.opacity = s.grams > 4 ? '1' : '0';
        }
      } else {
        const kettleDeg = -s.tilt * 25;
        if (v60KettleRef.current) {
          v60KettleRef.current.style.transform = `translate(${(-s.tilt * 8).toFixed(1)}px, ${(s.tilt * 4).toFixed(1)}px) rotate(${kettleDeg.toFixed(1)}deg)`;
        }
        const streamOn = s.tilt > 0.28;
        if (v60StreamRef.current) {
          v60StreamRef.current.style.opacity = streamOn ? '0.95' : '0';
          v60StreamRef.current.style.transform = `scaleY(${streamOn ? 1 : 0.05})`;
        }
        if (v60DripRef.current) {
          const dripping = s.grams > 10 && (streamOn || s.grams < mCfg.maxGrams);
          v60DripRef.current.style.opacity = dripping && streamOn ? '0.88' : s.grams > 12 ? '0.35' : '0';
        }
        if (v60GroundsRef.current) {
          const swell = 1 + Math.min(0.16, (s.grams / 60) * 0.16);
          v60GroundsRef.current.style.transform = `scaleY(${swell.toFixed(3)})`;
        }
        if (v60RippleRef.current) {
          const pulse = streamOn ? 0.85 + Math.sin(performance.now() * 0.012) * 0.28 : 0.4;
          v60RippleRef.current.style.opacity = streamOn ? '0.78' : '0';
          v60RippleRef.current.style.transform = `scale(${pulse.toFixed(3)})`;
        }
        const carafeFill = Math.min(1, s.grams / 270);
        if (v60LiquidRef.current) {
          v60LiquidRef.current.style.transform = `scaleY(${Math.max(0.02, carafeFill).toFixed(3)})`;
          v60LiquidRef.current.style.opacity = s.grams > 2 ? '1' : '0';
        }
      }
    },
    []
  );

  const finishEvaluation = useCallback(
    (activeMode: PourStudioMode) => {
      const s = simRef.current;
      s.holding = false;
      setHolding(false);
      stopHoldSound();
      if (s.rafId) {
        window.cancelAnimationFrame(s.rafId);
        s.rafId = 0;
      }
      const evaluation = evaluateSession(activeMode, s.grams, s.simSec, s.bloomAchieved);
      setResult(evaluation);
      setLogged(false);
      if (soundOn) {
        playStudioChime(evaluation.tone === 'gold' ? 'sweetspot' : 'done');
      }
    },
    [soundOn]
  );

  const resetStudio = useCallback(
    (nextMode?: PourStudioMode) => {
      const targetMode = nextMode ?? mode;
      const s = simRef.current;
      s.holding = false;
      s.grams = 0;
      s.simSec = 0;
      s.tilt = 0;
      s.pressure = 0;
      s.bloomWindowEntered = false;
      s.bloomPauseAccum = 0;
      s.bloomAchieved = false;
      s.sweetChimePlayed = false;
      s.lastFrameTs = 0;
      s.phase = 'ready';
      if (s.rafId) {
        window.cancelAnimationFrame(s.rafId);
        s.rafId = 0;
      }
      stopHoldSound();
      setHolding(false);
      setBloomBonus(false);
      setCanFinishV60(false);
      setResult(null);
      setLogged(false);
      setPhaseLabel('Ready on the bar');
      requestAnimationFrame(() => paintVisuals(targetMode));
    },
    [mode, paintVisuals]
  );

  // Physics loop
  const runTick = useCallback(
    (ts: number) => {
      const s = simRef.current;
      if (!s.lastFrameTs) s.lastFrameTs = ts;
      const dt = Math.min(0.05, (ts - s.lastFrameTs) / 1000);
      s.lastFrameTs = ts;

      const mCfg = MODE_CONFIG[mode];

      // Smooth kettle/lever tilt easing
      const targetTilt = s.holding ? 1 : 0;
      s.tilt += (targetTilt - s.tilt) * Math.min(1, dt * 10);

      if (mode === 'espresso') {
        if (s.holding) {
          // Ramp pressure: 0 -> 3 bar pre-infusion -> 9.0 bar core
          const targetBar = s.simSec < 4.5 ? 3.2 : 9.0;
          s.pressure += (targetBar - s.pressure) * Math.min(1, dt * 4.2);
          // 3.3x studio clock so a 27s shot feels engaging (~8s hold)
          s.simSec += dt * 3.35;
          const flowRate = s.pressure < 4 ? 0.55 : 1.62;
          s.grams = Math.min(mCfg.maxGrams, s.grams + flowRate * dt * 3.1);

          let nextPhase = 'Pre-Infusion · Saturating Puck';
          if (s.grams >= mCfg.sweetMin && s.grams <= mCfg.sweetMax) {
            nextPhase = 'Golden Honey Sweet Spot — Release Now!';
            if (!s.sweetChimePlayed) {
              s.sweetChimePlayed = true;
              if (soundOn) playStudioChime('sweetspot');
            }
          } else if (s.grams > mCfg.sweetMax) {
            nextPhase = 'Stream Blonding — Cut the Shot!';
          } else if (s.grams > 6) {
            nextPhase = '9-Bar Core Pull · Tiger-Stripe Crema';
          }
          if (nextPhase !== s.phase) {
            s.phase = nextPhase;
            setPhaseLabel(nextPhase);
          }

          if (s.grams >= mCfg.maxGrams) {
            paintVisuals(mode);
            finishEvaluation(mode);
            return;
          }
        } else {
          s.pressure = Math.max(0, s.pressure - dt * 14);
        }
      } else {
        // V60 Pour-Over physics
        if (s.holding) {
          s.simSec += dt * 10;
          s.grams = Math.min(mCfg.maxGrams, s.grams + 34 * dt);

          if (s.grams >= 32 && s.grams <= 68 && !s.bloomWindowEntered) {
            s.bloomWindowEntered = true;
          }
          if (s.grams >= 60 && !canFinishV60) {
            setCanFinishV60(true);
          }

          let nextPhase = 'Saturating Fresh Grounds…';
          if (s.grams >= 35 && s.grams <= 62 && !s.bloomAchieved) {
            nextPhase = 'Bloom Zone (~40 g) — Pause Briefly!';
          } else if (s.grams >= mCfg.sweetMin && s.grams <= mCfg.sweetMax) {
            nextPhase = '1 : 16 Sweet Spot — Ready to Serve!';
            if (!s.sweetChimePlayed) {
              s.sweetChimePlayed = true;
              if (soundOn) playStudioChime('sweetspot');
            }
          } else if (s.grams > mCfg.sweetMax) {
            nextPhase = 'Over-Pouring — Stop Kettle!';
          } else if (s.grams > 62) {
            nextPhase = 'Steady Concentric Spiral Pour…';
          }
          if (nextPhase !== s.phase) {
            s.phase = nextPhase;
            setPhaseLabel(nextPhase);
          }

          if (s.grams >= mCfg.maxGrams) {
            paintVisuals(mode);
            finishEvaluation(mode);
            return;
          }
        } else if (s.grams > 0) {
          // Released during V60 pour — check for Golden Bloom pause!
          if (s.bloomWindowEntered && !s.bloomAchieved && s.grams >= 30 && s.grams <= 72) {
            s.bloomPauseAccum += dt;
            s.simSec += dt * 12;
            const bloomMsg = 'CO₂ Degassing · Blooming…';
            if (s.phase !== bloomMsg) {
              s.phase = bloomMsg;
              setPhaseLabel(bloomMsg);
            }
            if (s.bloomPauseAccum >= 0.85) {
              s.bloomAchieved = true;
              setBloomBonus(true);
              s.phase = 'Golden Bloom Unlocked (+6%) — Continue to 240 g!';
              setPhaseLabel(s.phase);
              if (soundOn) playStudioChime('bloom');
            }
          }
        }
      }

      paintVisuals(mode);

      const keepRunning =
        s.holding ||
        s.tilt > 0.01 ||
        s.pressure > 0.05 ||
        (mode === 'v60' && s.bloomWindowEntered && !s.bloomAchieved && s.grams >= 30 && s.grams <= 72);

      if (keepRunning) {
        s.rafId = window.requestAnimationFrame(runTick);
      } else {
        s.rafId = 0;
        s.lastFrameTs = 0;
      }
    },
    [mode, soundOn, canFinishV60, paintVisuals, finishEvaluation]
  );

  const beginHold = useCallback(() => {
    if (result) return;
    const s = simRef.current;
    if (s.holding) return;
    s.holding = true;
    s.lastFrameTs = 0;
    setHolding(true);
    if (soundOn) startHoldSound(mode);
    if (!s.rafId) {
      s.rafId = window.requestAnimationFrame(runTick);
    }
  }, [mode, result, runTick, soundOn]);

  const endHold = useCallback(() => {
    const s = simRef.current;
    if (!s.holding) return;
    s.holding = false;
    setHolding(false);
    stopHoldSound();

    // In Espresso mode, releasing after pulling >= 10 g scores the shot immediately
    if (mode === 'espresso' && s.grams >= 10 && !result) {
      finishEvaluation('espresso');
    }
  }, [finishEvaluation, mode, result]);

  // Clean up on unmount or mode switch
  useEffect(() => {
    paintVisuals(mode);
    return () => {
      stopHoldSound();
      if (simRef.current.rafId) {
        window.cancelAnimationFrame(simRef.current.rafId);
        simRef.current.rafId = 0;
      }
    };
  }, [mode, paintVisuals]);

  const handleSwitchMode = (nextMode: PourStudioMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    resetStudio(nextMode);
  };

  const handleLogToJournal = () => {
    if (!result || logged) return;
    try {
      const JOURNAL_KEY = 'aurea-brew-journal-v1';
      const raw = window.localStorage.getItem(JOURNAL_KEY);
      const existing = raw ? (JSON.parse(raw) as unknown[]) : [];
      const entries = Array.isArray(existing) ? existing : [];
      const stars = result.score >= 92 ? 5 : result.score >= 80 ? 4 : 3;
      const newEntry = {
        id: `studio-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        coffee:
          mode === 'espresso'
            ? 'AURÉA Studio Espresso Practice'
            : 'AURÉA Studio V60 Pour-Over',
        bean: 'Arabica',
        method: mode === 'espresso' ? 'Espresso' : 'V60 Pour-Over',
        dose: String(cfg.dose),
        water: String(Math.round(result.yieldGrams)),
        grind: mode === 'espresso' ? 'Fine (9 bar)' : 'Medium-Fine (93°C)',
        rating: stars,
        notes: `${result.grade} (${result.score}% precision · ${result.ratioLabel}). ${result.verdict}`,
      };
      window.localStorage.setItem(JOURNAL_KEY, JSON.stringify([newEntry, ...entries]));
      setLogged(true);
      emitToast(`Logged ${result.score}% studio brew to your Brew Journal`);
    } catch {
      emitToast('Could not save to local Brew Journal');
    }
  };

  // Sweet-spot band percentage positions on ruler
  const sweetLeftPct = (cfg.sweetMin / cfg.maxGrams) * 100;
  const sweetWidthPct = ((cfg.sweetMax - cfg.sweetMin) / cfg.maxGrams) * 100;
  const bloomMarkPct = (40 / cfg.maxGrams) * 100;

  return (
    <div
      id="pour-studio"
      className="soft-card-shadow corner-frame scroll-mt-32 rounded-[22px] border gold-border-strong bg-white p-4 sm:scroll-mt-36 sm:rounded-[24px] sm:p-8"
    >
      {/* Header Row */}
      <div className="mb-4 flex flex-col gap-3 border-b gold-border pb-4 sm:mb-6 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:gap-4 sm:pb-5">
        <div>
          <span className="eyebrow-rule mb-1 inline-flex items-center gap-2.5 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-gold-deep sm:mb-1.5 sm:text-[0.68rem]">
            Interactive Barista Studio
          </span>
          <ScrollTextReveal
            as="h3"
            text="Hold-to-Pour"
            accent="Extraction Lab"
            className="font-serif text-[clamp(1.65rem,5.5vw,2.55rem)] font-medium leading-[1.08] text-ink"
          />
        </div>

        <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
          {/* Mode Switcher */}
          <div className="inline-flex flex-1 rounded-full border gold-border bg-pearl p-1 sm:flex-initial" role="tablist" aria-label="Brew studio mode">
            {(['espresso', 'v60'] as const).map((m) => {
              const active = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSwitchMode(m)}
                  className={`relative inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[0.7rem] font-semibold transition-colors sm:flex-initial sm:px-3.5 sm:text-[0.72rem] ${
                    active ? 'text-white' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={`pour-mode-pill-${uid}`}
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="gold-gradient absolute inset-0 rounded-full shadow-[0_4px_12px_rgba(184,147,74,0.28)]"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {m === 'espresso' ? (
                      <Flame className="h-3.5 w-3.5" />
                    ) : (
                      <Droplets className="h-3.5 w-3.5" />
                    )}
                    {MODE_CONFIG[m].shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setSoundOn((prev) => {
                if (prev) stopHoldSound();
                return !prev;
              });
            }}
            aria-label={soundOn ? 'Mute studio pour audio' : 'Enable studio pour audio'}
            title={soundOn ? 'Pour sound enabled' : 'Pour sound muted'}
            className="grid h-9 w-9 place-items-center rounded-full border gold-border bg-pearl text-gold-deep transition-colors hover:border-gold"
          >
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-60" />}
          </button>

          <button
            type="button"
            onClick={() => resetStudio()}
            aria-label="Reset pour studio"
            title="Reset studio"
            className="grid h-9 w-9 place-items-center rounded-full border gold-border bg-pearl text-ink-secondary transition-colors hover:border-gold hover:text-gold-deep"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Two-Column Studio */}
      <div className="grid items-center gap-4 sm:gap-6 lg:grid-cols-[1.04fr_0.96fr] lg:gap-7">
        {/* Left: Interactive Sculpted SVG Apparatus Stage */}
        <div className="cup-stage relative flex flex-col items-center justify-between overflow-hidden rounded-[18px] border gold-border p-3.5 sm:rounded-[20px] sm:p-6">
          {/* Top live phase pill */}
          <div className="mb-1 flex w-full flex-wrap items-center justify-between gap-1.5 sm:mb-2">
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border gold-border bg-white/95 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.1em] text-gold-deep sm:px-3 sm:text-[0.66rem] sm:tracking-[0.12em]">
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  holding ? 'animate-pulse bg-gold' : 'bg-gold/50'
                }`}
              />
              <span className="truncate">{phaseLabel}</span>
            </span>
            {mode === 'v60' && bloomBonus && (
              <motion.span
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-gold bg-gold-pale px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.08em] text-gold-deep"
              >
                <Sparkles className="h-3 w-3" /> Bloom +6%
              </motion.span>
            )}
          </div>

          {/* Animated SVG Apparatus (compact on mobile so Hold button stays visible on-screen!) */}
          <div className="relative my-0.5 w-full max-w-[232px] sm:my-1 sm:max-w-[300px] lg:max-w-[340px]">
            {mode === 'espresso' ? (
              <svg viewBox="0 0 360 300" className="h-auto w-full select-none" role="img" aria-label="Interactive 9-bar espresso machine pull simulator">
                <defs>
                  <linearGradient id={`esp-brass-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#7C5D22" />
                    <stop offset="35%" stopColor="#DFBF78" />
                    <stop offset="68%" stopColor="#B8934A" />
                    <stop offset="100%" stopColor="#6D501B" />
                  </linearGradient>
                  <linearGradient id={`esp-coffee-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#5C2D12" />
                    <stop offset="100%" stopColor="#1E0E07" />
                  </linearGradient>
                  <clipPath id={`esp-cup-clip-${uid}`}>
                    <path d="M132 194 L142 246 Q146 258 180 258 Q214 258 218 246 L228 194 Z" />
                  </clipPath>
                </defs>

                {/* Espresso Machine Upper Chassis */}
                <rect x="66" y="14" width="228" height="72" rx="14" fill="var(--surface-card)" stroke="var(--border-gold-strong)" strokeWidth="1.4" />
                <rect x="78" y="22" width="204" height="5" rx="2.5" fill={`url(#esp-brass-${uid})`} opacity="0.7" />

                {/* Analog 0-12 Bar Pressure Manometer */}
                <g transform="translate(116 52)">
                  <circle cx="0" cy="0" r="22" fill="var(--surface-pearl)" stroke={`url(#esp-brass-${uid})`} strokeWidth="2" />
                  {/* 9-bar sweet spot gold arc */}
                  <path d="M 10 -13 A 16 16 0 0 1 16 2" fill="none" stroke="#B8934A" strokeWidth="3.2" strokeLinecap="round" opacity="0.7" />
                  <text x="0" y="12" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#856527" letterSpacing="0.08em">
                    BAR
                  </text>
                  <line
                    ref={espNeedleRef}
                    x1="0"
                    y1="2"
                    x2="0"
                    y2="-15"
                    stroke="#1E1B18"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    style={{ transformOrigin: '0px 0px', transform: 'rotate(-120deg)' }}
                  />
                  <circle cx="0" cy="0" r="2.6" fill="#B8934A" />
                </g>

                {/* E61 Grouphead Collar */}
                <rect x="148" y="84" width="64" height="24" rx="5" fill={`url(#esp-brass-${uid})`} stroke="#7A5B22" strokeWidth="1" />

                {/* Pivoting Brass Extraction Lever */}
                <g
                  ref={espLeverRef}
                  style={{ transformOrigin: '248px 58px', transform: 'rotate(0deg)' }}
                >
                  <circle cx="248" cy="58" r="7" fill={`url(#esp-brass-${uid})`} stroke="#7A5B22" strokeWidth="1" />
                  <line x1="252" y1="58" x2="296" y2="42" stroke={`url(#esp-brass-${uid})`} strokeWidth="4.5" strokeLinecap="round" />
                  <circle cx="298" cy="41" r="6" fill="#2A1910" stroke="#C9A55A" strokeWidth="1" />
                </g>

                {/* Bottomless Naked Portafilter */}
                <path d="M142 108 L218 108 L212 126 L148 126 Z" fill="#2A1910" stroke="#B8934A" strokeWidth="1.2" />
                <rect x="216" y="112" width="70" height="8.5" rx="4.2" fill="#2A1910" stroke="#856527" strokeWidth="1" />
                <ellipse cx="180" cy="126" rx="22" ry="3.5" fill="#4B2B17" />

                {/* Live Tiger-Stripe Espresso Stream */}
                <path
                  ref={espStreamRef}
                  d="M180 128 C179 162, 181 196, 180 248"
                  fill="none"
                  stroke="#B9752F"
                  strokeWidth="4.4"
                  strokeLinecap="round"
                  style={{
                    transformOrigin: '180px 128px',
                    transform: 'scaleY(0.1)',
                    opacity: 0,
                    transition: 'stroke 0.35s ease',
                  }}
                />

                {/* Porcelain Saucer & Demitasse Cup */}
                <ellipse cx="180" cy="264" rx="58" ry="8" fill="var(--surface-card)" stroke="#B8934A" strokeWidth="1.3" />
                <path d="M224 206 C244 206, 244 238, 217 240" fill="none" stroke="#B8934A" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M224 206 C244 206, 244 238, 217 240" fill="none" stroke="var(--surface-card)" strokeWidth="2.1" strokeLinecap="round" />
                <path d="M130 192 L140 247 Q144 261 180 261 Q216 261 220 247 L230 192 Z" fill="var(--surface-card)" stroke="#B8934A" strokeWidth="1.45" />

                <g clipPath={`url(#esp-cup-clip-${uid})`}>
                  <rect
                    ref={espLiquidRef}
                    x="128"
                    y="196"
                    width="104"
                    height="62"
                    fill={`url(#esp-coffee-${uid})`}
                    style={{ transformOrigin: '180px 258px', transform: 'scaleY(0.02)', opacity: 0 }}
                  />
                  <rect
                    ref={espCremaRef}
                    x="128"
                    y="246"
                    width="104"
                    height="12"
                    fill="#C9924A"
                    style={{ opacity: 0 }}
                  />
                </g>
                <line x1="129" y1="192" x2="231" y2="192" stroke="#B8934A" strokeWidth="2.2" strokeLinecap="round" />

                {/* Minimal Scale Plinth */}
                <rect x="92" y="272" width="176" height="16" rx="4" fill="var(--surface-card)" stroke="var(--border-gold-strong)" strokeWidth="1.1" />
              </svg>
            ) : (
              <svg viewBox="0 0 360 300" className="h-auto w-full select-none" role="img" aria-label="Interactive V60 gooseneck pour-over simulator">
                <defs>
                  <linearGradient id={`v60-brass-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#7C5D22" />
                    <stop offset="40%" stopColor="#E6C984" />
                    <stop offset="100%" stopColor="#6D501B" />
                  </linearGradient>
                  <linearGradient id={`v60-brew-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#934B1D" />
                    <stop offset="100%" stopColor="#321609" />
                  </linearGradient>
                  <clipPath id={`v60-carafe-clip-${uid}`}>
                    <path d="M136 184 L204 184 L214 216 Q224 252 214 268 Q206 274 170 274 Q134 274 126 268 Q116 252 126 216 Z" />
                  </clipPath>
                  <clipPath id={`v60-cone-clip-${uid}`}>
                    <path d="M126 120 L214 120 L178 178 Q170 181 162 178 Z" />
                  </clipPath>
                </defs>

                {/* Live Gooseneck Water Stream */}
                <path
                  ref={v60StreamRef}
                  d="M172 78 C170 105, 170 126, 170 144"
                  fill="none"
                  stroke="#E5BF6E"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  style={{ transformOrigin: '172px 78px', transform: 'scaleY(0.05)', opacity: 0 }}
                />

                {/* Tilting Brushed-Brass Gooseneck Kettle */}
                <g
                  ref={v60KettleRef}
                  style={{ transformOrigin: '254px 66px', transform: 'rotate(0deg)' }}
                >
                  <path
                    d="M230 82 C208 84, 198 70, 188 58 C182 52, 176 50, 170 50"
                    fill="none"
                    stroke={`url(#v60-brass-${uid})`}
                    strokeWidth="5.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M280 46 C302 46, 306 82, 284 86"
                    fill="none"
                    stroke="#2A1910"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M230 38 L278 38 L282 88 Q282 94 254 94 Q226 94 226 88 Z"
                    fill={`url(#v60-brass-${uid})`}
                    stroke="#7A5B22"
                    strokeWidth="1"
                  />
                  <ellipse cx="254" cy="38" rx="24" ry="4" fill={`url(#v60-brass-${uid})`} stroke="#7A5B22" strokeWidth="0.9" />
                  <rect x="250" y="29" width="8" height="7" rx="1.8" fill="#2A1910" />
                </g>

                {/* Crystal Carafe */}
                <path d="M206 196 C230 198, 234 234, 214 252" fill="none" stroke="#B8934A" strokeWidth="4.4" strokeLinecap="round" />
                <path d="M206 196 C230 198, 234 234, 214 252" fill="none" stroke="var(--surface-card)" strokeWidth="2" strokeLinecap="round" />
                <path
                  d="M134 182 L206 182 L216 216 Q226 254 216 270 Q207 276 170 276 Q133 276 124 270 Q114 254 124 216 Z"
                  fill="rgba(255,255,255,0.48)"
                  stroke="#B8934A"
                  strokeWidth="1.4"
                />
                <g clipPath={`url(#v60-carafe-clip-${uid})`}>
                  <rect
                    ref={v60LiquidRef}
                    x="114"
                    y="194"
                    width="112"
                    height="82"
                    fill={`url(#v60-brew-${uid})`}
                    style={{ transformOrigin: '170px 274px', transform: 'scaleY(0.02)', opacity: 0 }}
                  />
                </g>
                <line
                  ref={v60DripRef}
                  x1="170"
                  y1="184"
                  x2="170"
                  y2="254"
                  stroke="#AE6424"
                  strokeWidth="2.2"
                  strokeDasharray="4 6"
                  strokeLinecap="round"
                  style={{ opacity: 0 }}
                />
                <rect x="130" y="179" width="80" height="5.5" rx="2.7" fill={`url(#v60-brass-${uid})`} />

                {/* V60 Glass Dripper & Swelling Coffee Bed */}
                <polygon points="128,120 138,108 170,111 202,108 212,120" fill="#FDFCF8" stroke="#D8CCB5" strokeWidth="0.9" />
                <path d="M124 119 L216 119 L179 180 Q170 183 161 180 Z" fill="rgba(255,255,255,0.6)" stroke="#B8934A" strokeWidth="1.4" />
                <g clipPath={`url(#v60-cone-clip-${uid})`}>
                  <g ref={v60GroundsRef} style={{ transformOrigin: '170px 180px' }}>
                    <path d="M134 142 L206 142 L178 182 L162 182 Z" fill="#4B2B17" />
                    <ellipse cx="170" cy="143" rx="34" ry="5" fill="#7B4824" />
                  </g>
                </g>
                <ellipse
                  ref={v60RippleRef}
                  cx="170"
                  cy="143"
                  rx="18"
                  ry="3.2"
                  fill="none"
                  stroke="#E8CF92"
                  strokeWidth="1.3"
                  style={{ transformOrigin: '170px 143px', opacity: 0 }}
                />
                <line x1="122" y1="119" x2="218" y2="119" stroke="#B8934A" strokeWidth="2.2" strokeLinecap="round" />

                {/* Scale Plinth */}
                <rect x="86" y="278" width="168" height="14" rx="3.5" fill="var(--surface-card)" stroke="var(--border-gold-strong)" strokeWidth="1.1" />
              </svg>
            )}
          </div>

          {/* Live Digital Barista Scale Strip */}
          <div className="mt-1.5 grid w-full grid-cols-3 gap-1.5 sm:mt-2 sm:gap-2">
            <div className="rounded-[10px] border gold-border bg-white/90 px-1.5 py-1.5 text-center sm:px-2.5 sm:py-2">
              <span
                ref={gramsReadoutRef}
                className="block font-serif text-[1.1rem] font-semibold leading-tight tabular-nums text-ink sm:text-[1.25rem]"
              >
                0.0 g
              </span>
              <span className="text-[0.56rem] uppercase tracking-[0.1em] text-gold-deep sm:text-[0.6rem] sm:tracking-[0.14em]">
                Target {cfg.target} g
              </span>
            </div>
            <div className="rounded-[10px] border gold-border bg-white/90 px-1.5 py-1.5 text-center sm:px-2.5 sm:py-2">
              <span
                ref={timeReadoutRef}
                className="block font-serif text-[1.1rem] font-semibold leading-tight tabular-nums text-ink sm:text-[1.25rem]"
              >
                0.0 s
              </span>
              <span className="text-[0.56rem] uppercase tracking-[0.1em] text-gold-deep sm:text-[0.6rem] sm:tracking-[0.14em]">
                Brew Clock
              </span>
            </div>
            <div className="rounded-[10px] border gold-border bg-white/90 px-1.5 py-1.5 text-center sm:px-2.5 sm:py-2">
              <span
                ref={metricReadoutRef}
                className="block font-serif text-[1.1rem] font-semibold leading-tight tabular-nums text-ink sm:text-[1.25rem]"
              >
                {mode === 'espresso' ? '0.0 bar' : '1 : 0.0'}
              </span>
              <span className="text-[0.56rem] uppercase tracking-[0.1em] text-gold-deep sm:text-[0.6rem] sm:tracking-[0.14em]">
                {mode === 'espresso' ? 'Pressure' : `Ideal ${cfg.idealRatio}`}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Tactile Controls, Sweet-Spot Ruler & Barista Scorecard */}
        <div className="flex flex-col gap-3.5 sm:gap-5">
          {/* Instructions move below controls on mobile so Ruler + Hold button sit directly under the apparatus */}
          <div className="order-3 lg:order-1">
            <span className="text-[0.66rem] font-semibold uppercase tracking-[0.15em] text-gold-deep sm:text-[0.68rem]">
              {cfg.label} · {cfg.dose} g Dose → {cfg.target} g Target
            </span>
            <p className="mt-1 text-[0.82rem] leading-[1.6] text-ink-secondary sm:mt-1.5 sm:text-[0.88rem] sm:leading-[1.64]">
              {cfg.instruction}
            </p>
          </div>

          {/* Live Sweet-Spot Extraction Ruler */}
          <div className="order-1 rounded-[14px] border gold-border bg-pearl p-3.5 sm:rounded-[16px] sm:p-4 lg:order-2">
            <div className="mb-2 flex items-center justify-between text-[0.68rem] font-semibold uppercase tracking-[0.12em]">
              <span className="text-ink-muted">0 g</span>
              <span className="text-gold-deep">
                Sweet Spot · {cfg.sweetMin}–{cfg.sweetMax} g
              </span>
              <span className="text-ink-muted">{cfg.maxGrams} g</span>
            </div>

            <div className="relative h-4 overflow-hidden rounded-full border gold-border bg-white">
              {/* Target Sweet-Spot Highlight Zone */}
              <div
                aria-hidden="true"
                className="absolute bottom-0 top-0 border-x border-gold/60 bg-gold-pale/90"
                style={{
                  left: `${sweetLeftPct}%`,
                  width: `${sweetWidthPct}%`,
                }}
              />

              {/* V60 40 g Bloom Guide Tick */}
              {mode === 'v60' && (
                <div
                  aria-hidden="true"
                  title="40 g Bloom Pause Zone"
                  className="absolute bottom-0 top-0 w-[2px] bg-gold/75"
                  style={{ left: `${bloomMarkPct}%` }}
                />
              )}

              {/* Live GPU Fill Bar */}
              <div
                ref={rulerFillRef}
                className="gold-bar absolute inset-0 origin-left opacity-85 will-change-transform"
                style={{ transform: 'scaleX(0)' }}
              />

              {/* Live Needle Marker */}
              <div
                ref={rulerNeedleRef}
                className="absolute bottom-0 top-0 w-[3px] -translate-x-1/2 rounded-full bg-ink shadow-[0_0_6px_rgba(0,0,0,0.28)]"
                style={{ left: '0%' }}
              />
            </div>

            {mode === 'v60' && (
              <div className="mt-1.5 flex items-center justify-between text-[0.68rem] text-ink-muted">
                <span>▲ 40 g bloom mark</span>
                <span>{bloomBonus ? '✓ Golden Bloom unlocked' : 'Release near 40 g for +6% bonus'}</span>
              </div>
            )}
          </div>

          {/* Hold-to-Pour Interactive Action Area OR Barista Scorecard */}
          <div className="order-2 lg:order-3">
          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div
                key="controls"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="flex flex-col gap-2.5 sm:gap-3"
              >
                <button
                  type="button"
                  onContextMenu={(e) => e.preventDefault()}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    try {
                      e.currentTarget.setPointerCapture(e.pointerId);
                    } catch {
                      // Ignore capture errors on synthetic pointers
                    }
                    beginHold();
                  }}
                  onPointerUp={(e) => {
                    try {
                      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                        e.currentTarget.releasePointerCapture(e.pointerId);
                      }
                    } catch {
                      // Ignore
                    }
                    endHold();
                  }}
                  onPointerCancel={endHold}
                  onKeyDown={(e) => {
                    if (e.code === 'Space' && !e.repeat) {
                      e.preventDefault();
                      beginHold();
                    }
                  }}
                  onKeyUp={(e) => {
                    if (e.code === 'Space') {
                      e.preventDefault();
                      endHold();
                    }
                  }}
                  className={`touch-hold-btn gold-gradient gold-shadow relative flex w-full items-center justify-center gap-2.5 rounded-full px-5 py-3.5 text-[0.78rem] font-semibold uppercase tracking-[0.09em] text-white transition-transform duration-150 sm:px-6 sm:py-4 sm:text-[0.82rem] sm:tracking-[0.1em] ${
                    holding
                      ? 'scale-[0.975] ring-4 ring-gold/25'
                      : 'hover:-translate-y-0.5'
                  }`}
                >
                  <Coffee className="h-4 w-4 shrink-0" />
                  {holding ? cfg.holdingLabel : cfg.holdPrompt}
                </button>

                {mode === 'v60' && canFinishV60 && !holding && (
                  <motion.button
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    type="button"
                    onClick={() => finishEvaluation('v60')}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border gold-border-strong bg-gold-pale px-5 py-3 text-[0.75rem] font-semibold uppercase tracking-[0.09em] text-gold-deep transition-colors hover:border-gold hover:text-ink"
                  >
                    <Award className="h-4 w-4" /> Taste &amp; Score My Pour
                  </motion.button>
                )}

                <p className="hidden text-center text-[0.74rem] text-ink-muted sm:block">
                  Press &amp; hold with mouse, touch, or focus button and hold{' '}
                  <kbd className="rounded border gold-border bg-pearl px-1.5 py-0.5 text-[0.68rem] font-medium text-gold-deep">
                    Space
                  </kbd>
                </p>
                <p className="text-center text-[0.72rem] text-ink-muted sm:hidden">
                  Press &amp; hold the gold button above with your thumb
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="scorecard"
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
                className="flex flex-col gap-3.5 rounded-[18px] border gold-border-strong bg-pearl p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                      <Award className="h-3.5 w-3.5" /> Barista Extraction Score
                    </span>
                    <h4 className="mt-0.5 font-serif text-[1.35rem] font-medium leading-tight text-ink sm:text-[1.5rem]">
                      {result.grade}
                    </h4>
                  </div>
                  <div
                    className={`grid h-13 w-13 shrink-0 place-items-center rounded-full border-2 font-serif text-[1.18rem] font-semibold tabular-nums sm:h-14 sm:w-14 sm:text-[1.25rem] ${
                      result.tone === 'gold'
                        ? 'border-gold bg-white text-gold-deep shadow-[0_6px_18px_rgba(184,147,74,0.22)]'
                        : result.tone === 'amber'
                          ? 'border-gold/60 bg-white text-ink'
                          : 'border-[#B46A46] bg-[#FFF6F1] text-[#8A4525]'
                    }`}
                  >
                    {result.score}%
                  </div>
                </div>

                <p className="text-[0.82rem] leading-[1.58] text-ink-secondary sm:text-[0.84rem]">
                  {result.verdict}
                </p>

                <div className="grid grid-cols-3 gap-2 text-center text-[0.74rem]">
                  <div className="rounded-[10px] border gold-border bg-white px-2 py-2">
                    <span className="block font-semibold tabular-nums text-ink">
                      {result.yieldGrams.toFixed(1)} g
                    </span>
                    <span className="text-[0.62rem] uppercase tracking-[0.1em] text-ink-muted">
                      Yield
                    </span>
                  </div>
                  <div className="rounded-[10px] border gold-border bg-white px-2 py-2">
                    <span className="block font-semibold tabular-nums text-ink">
                      {result.ratioLabel}
                    </span>
                    <span className="text-[0.62rem] uppercase tracking-[0.1em] text-ink-muted">
                      Ratio
                    </span>
                  </div>
                  <div className="rounded-[10px] border gold-border bg-white px-2 py-2">
                    <span className="block font-semibold tabular-nums text-ink">
                      {result.simSeconds.toFixed(0)} s
                    </span>
                    <span className="text-[0.62rem] uppercase tracking-[0.1em] text-ink-muted">
                      Time
                    </span>
                  </div>
                </div>

                <div className="border-l-2 border-gold bg-white px-3 py-2 text-[0.77rem] leading-[1.5] text-ink-secondary sm:text-[0.78rem]">
                  <strong className="text-gold-deep">Dial-In Tip:</strong> {result.tip}
                </div>

                <div className="grid grid-cols-1 gap-2 pt-1 sm:flex sm:flex-wrap sm:items-center">
                  <button
                    type="button"
                    onClick={() => resetStudio()}
                    className="gold-gradient gold-shadow inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-[0.74rem] font-semibold uppercase tracking-[0.08em] text-white transition-transform hover:-translate-y-0.5 active:scale-[0.97]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Pour Again
                  </button>
                  <button
                    type="button"
                    onClick={handleLogToJournal}
                    disabled={logged}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border gold-border-strong bg-white px-4 py-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-gold-deep transition-colors hover:border-gold hover:bg-gold-pale hover:text-ink disabled:opacity-75"
                  >
                    {logged ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Logged
                      </>
                    ) : (
                      <>
                        <BookOpen className="h-3.5 w-3.5" /> Log in Journal
                      </>
                    )}
                  </button>
                  {logged && (
                    <Link
                      to="/journal"
                      className="text-center text-[0.72rem] font-semibold text-gold-deep underline underline-offset-4 hover:text-ink"
                    >
                      View Journal →
                    </Link>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
});
