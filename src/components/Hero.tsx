import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import gsap from 'gsap';
import { ArrowRight, Coffee, Image as ImageIcon, Play, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BEAN_SPECIES, COFFEE_DRINKS, TOTAL_LAB_COMBINATIONS } from '../data/coffeeData';
import { BREW_STAGES, CoffeeBrewHero } from './CoffeeBrewHero';

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const statBeansRef = useRef<HTMLSpanElement>(null);
  const statDrinksRef = useRef<HTMLSpanElement>(null);
  const statCombosRef = useRef<HTMLSpanElement>(null);

  const [mode, setMode] = useState<'brew' | 'photo'>('brew');
  const [stageIdx, setStageIdx] = useState(0);
  const [replaySignal, setReplaySignal] = useState(0);

  const handleStageChange = useCallback((idx: number) => {
    setStageIdx(idx);
  }, []);

  // Lightweight GSAP entrance timeline + stat counters (StrictMode-safe)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (prefersReduced) {
        if (statBeansRef.current) statBeansRef.current.textContent = String(BEAN_SPECIES.length);
        if (statDrinksRef.current) statDrinksRef.current.textContent = String(COFFEE_DRINKS.length);
        if (statCombosRef.current) {
          statCombosRef.current.textContent = TOTAL_LAB_COMBINATIONS.toLocaleString();
        }
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: 'expo.out', force3D: true } });

      tl.from('.hero-eyebrow', { opacity: 0, x: -14, duration: 0.65 })
        .from(
          '.hero-line-inner',
          { yPercent: 108, opacity: 0, duration: 0.85, stagger: 0.09 },
          '-=0.4'
        )
        .from('.hero-lead', { opacity: 0, y: 16, duration: 0.65 }, '-=0.55')
        .from('.hero-cta', { opacity: 0, y: 14, duration: 0.6, stagger: 0.08 }, '-=0.48')
        .from('.hero-stats-bar', { opacity: 0, y: 12, duration: 0.6 }, '-=0.42');

      const counters = [
        { ref: statBeansRef, target: BEAN_SPECIES.length, duration: 0.85 },
        { ref: statDrinksRef, target: COFFEE_DRINKS.length, duration: 1.05 },
        { ref: statCombosRef, target: TOTAL_LAB_COMBINATIONS, duration: 1.35 },
      ];

      counters.forEach(({ ref, target, duration }) => {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration,
          delay: 0.25,
          ease: 'power3.out',
          onUpdate: () => {
            if (ref.current) {
              ref.current.textContent = Math.round(obj.val).toLocaleString();
            }
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const activeStage = BREW_STAGES[stageIdx] ?? BREW_STAGES[0];

  return (
    <section ref={sectionRef} className="relative py-8 sm:py-16 lg:py-[72px]">
      <div className="mx-auto grid w-[min(100%-32px,1240px)] items-center gap-9 sm:w-[min(100%-48px,1240px)] lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
        {/* Left Column: Editorial Masked GSAP Headline + Counters */}
        <div className="max-w-[600px]">
          <span className="hero-eyebrow eyebrow-rule mb-4 inline-flex items-center gap-3 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-deep sm:mb-5 sm:text-[0.72rem] sm:tracking-[0.22em]">
            Edition I · Coffee Encyclopedia
          </span>

          <h1 className="mb-5 font-serif text-[clamp(2.65rem,5.6vw,5rem)] font-normal leading-[1.03] tracking-[-0.02em] text-ink sm:mb-6">
            <span className="block overflow-hidden pb-1">
              <span className="hero-line-inner block">Every Bean.</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="hero-line-inner block">Every Pour.</span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span className="hero-line-inner block italic text-gold-deep">In Quiet Gold.</span>
            </span>
          </h1>

          <p className="hero-lead mb-7 max-w-[520px] text-[0.96rem] leading-[1.7] text-ink-secondary sm:mb-9 sm:text-[1.05rem] sm:leading-[1.75]">
            A calm multi-page guide to the world’s four coffee bean species, twenty-one classic and
            modern coffee drinks, exact porcelain-cup ratios, and harmonious combinations to sip,
            spice, and pair.
          </p>

          <div className="mb-9 flex flex-col gap-3 sm:mb-12 sm:flex-row sm:flex-wrap sm:gap-3.5">
            <motion.div
              className="hero-cta w-full sm:w-auto"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            >
              <Link
                to="/atlas"
                className="gold-gradient gold-shadow gold-shadow-hover inline-flex w-full items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-[0.8rem] font-medium uppercase tracking-[0.07em] text-white sm:w-auto sm:text-[0.82rem]"
              >
                Explore Coffee Atlas
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>

            <motion.div
              className="hero-cta w-full sm:w-auto"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            >
              <Link
                to="/discover"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border gold-border-strong bg-white px-6 py-3.5 text-[0.8rem] font-medium uppercase tracking-[0.07em] text-ink transition-colors duration-200 hover:border-gold hover:text-gold-deep sm:w-auto sm:text-[0.82rem]"
              >
                <Coffee className="h-3.5 w-3.5 text-gold-deep" />
                Find My Cup
              </Link>
            </motion.div>
          </div>

          <div className="hero-stats-bar grid grid-cols-3 justify-start gap-4 border-t gold-border pt-6 sm:gap-10 sm:pt-7">
            <div>
              <span
                ref={statBeansRef}
                className="block font-serif text-[1.95rem] font-medium leading-none tabular-nums text-ink sm:text-[2.3rem]"
              >
                {BEAN_SPECIES.length}
              </span>
              <span className="mt-1.5 block text-[0.62rem] uppercase tracking-[0.12em] text-gold-deep sm:mt-2 sm:text-[0.7rem] sm:tracking-[0.16em]">
                Bean Species
              </span>
            </div>
            <div>
              <span
                ref={statDrinksRef}
                className="block font-serif text-[1.95rem] font-medium leading-none tabular-nums text-ink sm:text-[2.3rem]"
              >
                {COFFEE_DRINKS.length}
              </span>
              <span className="mt-1.5 block text-[0.62rem] uppercase tracking-[0.12em] text-gold-deep sm:mt-2 sm:text-[0.7rem] sm:tracking-[0.16em]">
                Coffee Types
              </span>
            </div>
            <div>
              <span
                ref={statCombosRef}
                className="block font-serif text-[1.95rem] font-medium leading-none tabular-nums text-ink sm:text-[2.3rem]"
              >
                {TOTAL_LAB_COMBINATIONS.toLocaleString()}
              </span>
              <span className="mt-1.5 block text-[0.62rem] uppercase tracking-[0.12em] text-gold-deep sm:mt-2 sm:text-[0.7rem] sm:tracking-[0.16em]">
                Lab Combos
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Crisp 60fps Arched Pour-Over Animation + Zero-Overlap Mobile Stack */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col items-center gap-4 sm:block sm:pb-5 sm:pr-4 sm:pt-2"
        >
          <div className="relative flex w-full justify-center">
            {/* Offset gold hairline arch frame (tablet/desktop) */}
            <div
              className="pointer-events-none absolute bottom-0 left-7 right-0 top-6 hidden rounded-b-[18px] rounded-t-[260px] border gold-border-strong sm:block"
              aria-hidden="true"
            />

            {/* Main Arched Showcase Frame */}
            <div className="relative aspect-[4/5] w-full max-w-[380px] overflow-hidden rounded-b-[18px] rounded-t-[260px] border gold-border bg-white shadow-[0_18px_44px_rgba(30,27,24,0.09)] sm:max-w-[450px]">
              <AnimatePresence mode="wait">
                {mode === 'brew' ? (
                  <motion.div
                    key={`brew-${replaySignal}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.28 }}
                    className="h-full w-full"
                  >
                    <CoffeeBrewHero
                      onStageChange={handleStageChange}
                      progressBarRef={progressBarRef}
                      replaySignal={replaySignal}
                    />
                  </motion.div>
                ) : (
                  <motion.img
                    key="photo"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.32 }}
                    src="/assets/hero-espresso.jpg"
                    alt="White fine porcelain espresso cup with a brushed gold rim holding rich espresso with golden crema on pale marble"
                    className="h-full w-full object-cover"
                  />
                )}
              </AnimatePresence>

              {/* Bottom-Right Controls (desktop/tablet overlay inside arch) */}
              <div className="absolute bottom-5 right-5 z-10 hidden items-center gap-1.5 sm:flex">
                {mode === 'brew' && (
                  <button
                    type="button"
                    onClick={() => setReplaySignal((n) => n + 1)}
                    aria-label="Replay brewing animation"
                    title="Replay pour"
                    className="grid h-8 w-8 place-items-center rounded-full border gold-border-strong bg-white/95 text-gold-deep transition-colors hover:border-gold hover:bg-gold-pale"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMode((prev) => (prev === 'brew' ? 'photo' : 'brew'))}
                  aria-label={mode === 'brew' ? 'Switch to studio photo' : 'Switch to live brew animation'}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border gold-border-strong bg-white/95 px-3 text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-gold-deep transition-colors hover:border-gold hover:bg-gold-pale"
                >
                  {mode === 'brew' ? (
                    <>
                      <ImageIcon className="h-3 w-3" /> Photo
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" /> Brew
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Controls + Card stacked cleanly below arch (zero overlap on 320px–639px!) */}
          <div className="flex w-full max-w-[380px] flex-col gap-3 sm:block sm:w-auto sm:max-w-none">
            <div className="flex items-center justify-center gap-2 sm:hidden">
              {mode === 'brew' && (
                <button
                  type="button"
                  onClick={() => setReplaySignal((n) => n + 1)}
                  aria-label="Replay brewing animation"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border gold-border-strong bg-white px-4 text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-gold-deep"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Replay
                </button>
              )}
              <button
                type="button"
                onClick={() => setMode((prev) => (prev === 'brew' ? 'photo' : 'brew'))}
                aria-label={mode === 'brew' ? 'Switch to studio photo' : 'Switch to live brew animation'}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border gold-border-strong bg-white px-4 text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-gold-deep"
              >
                {mode === 'brew' ? (
                  <>
                    <ImageIcon className="h-3.5 w-3.5" /> Studio Photo
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" /> Live Brew
                  </>
                )}
              </button>
            </div>

            <div className="w-full sm:absolute sm:bottom-8 sm:-left-4 sm:z-20 sm:w-[244px]">
              <Link
                to={mode === 'brew' ? '/atlas/v60' : '/atlas/espresso'}
                className="block overflow-hidden rounded-[14px] border gold-border-strong bg-white/95 shadow-[0_10px_28px_rgba(30,27,24,0.08)] transition-transform duration-200 hover:-translate-y-0.5 hover:border-gold"
              >
                <div className="px-4.5 py-3.5">
                  <div className="mb-1 flex items-center justify-between gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
                    <span>{mode === 'brew' ? `Live Ritual · ${activeStage.step}` : 'Signature Study · 01'}</span>
                    {mode === 'brew' && (
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-gold" />
                    )}
                  </div>

                  <div className="font-serif text-[1.22rem] leading-tight text-ink">
                    {mode === 'brew' ? activeStage.label : 'Golden-Crema Espresso'}
                  </div>

                  <div className="mt-1 text-[0.72rem] text-ink-muted">
                    {mode === 'brew'
                      ? activeStage.meta
                      : '93°C · 9 Bars · 30 ml → View recipe'}
                  </div>
                </div>

                {mode === 'brew' && (
                  <div className="h-[2.5px] w-full bg-champagne">
                    <div
                      ref={progressBarRef}
                      className="h-full origin-left bg-gold will-change-transform"
                      style={{ transform: 'scaleX(0)' }}
                    />
                  </div>
                )}
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
