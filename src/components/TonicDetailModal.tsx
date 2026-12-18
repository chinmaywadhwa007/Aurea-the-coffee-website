import { useEffect } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, Copy, Download, FlaskConical, Share2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { EspressoTonicCombo } from '../data/espressoTonics';
import { getTonicDetails } from '../utils/tonicDetails';
import { CupIllustration } from './CupIllustration';

interface TonicDetailModalProps {
  combo: EspressoTonicCombo | null;
  indexLabel?: string;
  saved: boolean;
  onToggleSave: (id: string) => void;
  onShare: (combo: EspressoTonicCombo) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onCopy: (combo: EspressoTonicCombo) => void;
  onDownload: (combo: EspressoTonicCombo) => void;
  onTryInLab?: (combo: EspressoTonicCombo) => void;
  isExporting: boolean;
}

export function TonicDetailModal({
  combo,
  indexLabel,
  saved,
  onToggleSave,
  onShare,
  onClose,
  onPrev,
  onNext,
  onCopy,
  onDownload,
  onTryInLab,
  isExporting,
}: TonicDetailModalProps) {
  useEffect(() => {
    if (!combo) return;
    document.body.classList.add('modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') onPrev();
      else if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [combo, onClose, onPrev, onNext]);

  const details = combo ? getTonicDetails(combo) : null;

  return (
    <AnimatePresence>
      {combo && details && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tonic-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="modal-backdrop-surface absolute inset-0"
          />

          <motion.div
            key={combo.id}
            initial={{ opacity: 0, y: 24, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.99 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[92dvh] w-full max-w-[920px] overflow-y-auto overscroll-contain rounded-t-[24px] border border-b-0 gold-border-strong bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_28px_72px_rgba(0,0,0,0.28)] sm:max-h-[calc(100dvh-40px)] sm:rounded-[22px] sm:border-b sm:pb-0"
          >
            {/* Mobile Sheet Handle */}
            <div className="sticky top-0 z-20 border-b gold-border bg-white/98">
              <div className="flex justify-center pt-2 sm:hidden" aria-hidden="true">
                <span className="h-1 w-10 rounded-full bg-gold/35" />
              </div>

              {/* Top Utility Bar */}
              <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-7 sm:py-3.5">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <span className="truncate rounded-full border gold-border-strong bg-gold-pale px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-gold-deep sm:px-3 sm:text-[0.65rem] sm:tracking-[0.14em]">
                    {combo.family}
                  </span>
                  {indexLabel && (
                    <span className="shrink-0 text-[0.7rem] tabular-nums text-ink-muted sm:text-[0.72rem]">{indexLabel}</span>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous tonic recipe"
                  title="Previous (←)"
                  className="grid h-8 w-8 place-items-center rounded-full border gold-border bg-pearl text-ink-secondary hover:border-gold hover:text-gold-deep"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next tonic recipe"
                  title="Next (→)"
                  className="grid h-8 w-8 place-items-center rounded-full border gold-border bg-pearl text-ink-secondary hover:border-gold hover:text-gold-deep"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close tonic details"
                  title="Close (Esc)"
                  className="ml-1 grid h-8 w-8 place-items-center rounded-full border gold-border-strong bg-white text-ink hover:border-gold hover:bg-gold-pale"
                >
                  <X className="h-4 w-4" />
                </button>
                </div>
              </div>
            </div>

            {/* Body Grid */}
            <div className="grid md:grid-cols-[0.78fr_1.22fr]">
              {/* Left Column: Glass Illustration + Exact Layer Measurements */}
              <div className="cup-stage flex flex-col items-center justify-start gap-5 border-b gold-border p-5 sm:gap-6 sm:p-8 md:border-b-0 md:border-r">
                <CupIllustration
                  layers={combo.layers}
                  cupShape="tallGlass"
                  garnish={combo.cupGarnish}
                  size="large"
                  showSteam={false}
                  showFizz
                  label={`${combo.name} detailed glass illustration`}
                />

                <div className="w-full">
                  <div className="mb-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                    Exact Ingredients ({combo.volume} ml)
                  </div>
                  <div className="flex flex-col gap-2">
                    {combo.recipe.map(([item, amt], idx) => (
                      <div
                        key={item}
                        className="flex items-center justify-between gap-2.5 rounded-[10px] border gold-border bg-white px-3.5 py-2.5 text-[0.8rem]"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-3 w-3 shrink-0 rounded-[3px] border border-ink/15"
                            style={{
                              backgroundColor:
                                combo.layers[Math.min(idx, combo.layers.length - 1)]?.color ??
                                '#C69656',
                            }}
                          />
                          <span className="text-ink">{item}</span>
                        </div>
                        <span className="shrink-0 font-semibold tabular-nums text-gold-deep">
                          {amt}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tasting Bars */}
                <div className="w-full border-t gold-border pt-4">
                  <div className="mb-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                    Tasting Balance
                  </div>
                  <div className="grid gap-2">
                    {Object.entries(details.tasting).map(([label, val], idx) => (
                      <div
                        key={label}
                        className="grid grid-cols-[78px_1fr_30px] items-center gap-2.5 text-[0.74rem]"
                      >
                        <span className="text-ink-muted">{label}</span>
                        <div className="h-[5px] overflow-hidden rounded-full border border-gold/15 bg-white">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: val / 100 }}
                            transition={{
                              duration: 0.5,
                              delay: 0.08 + idx * 0.045,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="gold-bar h-full w-full origin-left rounded-full will-change-transform"
                          />
                        </div>
                        <span className="text-right font-semibold tabular-nums text-gold-deep">
                          {val}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Full Specs, Step-by-Step Build, Pairings, Pro Tips */}
              <div className="flex flex-col gap-5 p-5 pb-[calc(24px+env(safe-area-inset-bottom))] sm:p-8">
                <div>
                  <span className="eyebrow-rule mb-2 inline-flex items-center gap-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
                    {combo.styleTag}
                  </span>
                  <h2
                    id="tonic-modal-title"
                    className="font-serif text-[clamp(2rem,3.6vw,2.75rem)] font-medium leading-[1.08] text-ink"
                  >
                    {combo.name}
                  </h2>
                  <p className="mt-2.5 text-[0.92rem] leading-[1.66] text-ink-secondary">
                    {combo.description}
                  </p>
                </div>

                {/* Flavor Tags */}
                <div className="flex flex-wrap gap-1.5">
                  {combo.notes.map((n) => (
                    <span
                      key={n}
                      className="rounded-full border gold-border-strong bg-gold-pale px-3 py-0.5 text-[0.72rem] font-medium text-gold-deep"
                    >
                      {n}
                    </span>
                  ))}
                </div>

                {/* Specification Grid */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {[
                    ['Recommended Bean', `${combo.bean} (${combo.roast})`],
                    ['Garnish', combo.garnishLabel],
                    ['Glassware', details.glassware],
                    ['Serve Temp · Ideal Hour', `${details.serveTemp} · ${combo.bestTime}`],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-[10px] border gold-border bg-pearl px-3.5 py-2.5">
                      <span className="block text-[0.62rem] uppercase tracking-[0.14em] text-ink-muted">
                        {k}
                      </span>
                      <span className="mt-0.5 block text-[0.82rem] font-medium text-ink">{v}</span>
                    </div>
                  ))}
                </div>

                {/* Step-by-Step Build */}
                <div>
                  <h3 className="mb-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                    How to Layer &amp; Build
                  </h3>
                  <ol className="grid gap-2">
                    {details.steps.map((step, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.28, delay: 0.06 + i * 0.045, ease: [0.22, 1, 0.36, 1] }}
                        className="flex items-start gap-3 rounded-[10px] border gold-border bg-pearl px-3.5 py-2.5 text-[0.82rem] leading-[1.52] text-ink-secondary"
                      >
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold text-[0.64rem] font-semibold tabular-nums text-white">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </motion.li>
                    ))}
                  </ol>
                </div>

                {/* Food Pairings */}
                <div>
                  <h3 className="mb-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                    Best Served Beside
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {details.foodPairings.map((food) => (
                      <span
                        key={food}
                        className="rounded-full border gold-border bg-white px-3 py-1 text-[0.76rem] text-ink-secondary"
                      >
                        {food}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Pro Tip & Variation */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="border-l-2 border-gold bg-pearl px-3.5 py-2.5 text-[0.79rem] leading-[1.52] text-ink-secondary">
                    <strong className="mb-0.5 block text-[0.66rem] uppercase tracking-[0.14em] text-gold-deep">
                      Barista Tip
                    </strong>
                    {details.proTip}
                  </div>
                  <div className="border-l-2 border-gold/60 bg-pearl px-3.5 py-2.5 text-[0.79rem] leading-[1.52] text-ink-secondary">
                    <strong className="mb-0.5 block text-[0.66rem] uppercase tracking-[0.14em] text-gold-deep">
                      Easy Variation
                    </strong>
                    {details.variation}
                  </div>
                </div>

                {/* Action Row */}
                <div className="grid grid-cols-2 gap-2 border-t gold-border pt-4 sm:flex sm:flex-wrap sm:gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleSave(combo.id)}
                    className="gold-gradient gold-shadow col-span-2 inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[0.74rem] font-medium uppercase tracking-[0.07em] text-white sm:col-span-1"
                  >
                    <Bookmark className="h-3.5 w-3.5" fill={saved ? 'currentColor' : 'none'} />
                    {saved ? 'Saved Tonic' : 'Save Tonic'}
                  </button>
                  {onTryInLab && (
                    <button
                      type="button"
                      onClick={() => onTryInLab(combo)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border gold-border-strong bg-gold-pale px-3.5 py-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.07em] text-gold-deep hover:border-gold hover:text-ink sm:px-4 sm:text-[0.74rem]"
                    >
                      <FlaskConical className="h-3.5 w-3.5" /> Try in Lab
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => onDownload(combo)}
                    className={`${onTryInLab ? '' : 'col-span-2 sm:col-span-1'} inline-flex items-center justify-center gap-1.5 rounded-full border gold-border bg-pearl px-3.5 py-2.5 text-[0.72rem] font-medium uppercase tracking-[0.07em] text-gold-deep hover:border-gold hover:bg-gold-pale hover:text-ink disabled:opacity-60 sm:px-5 sm:text-[0.74rem]`}
                  >
                    <Download className="h-3.5 w-3.5" />
                    {isExporting ? 'Saving…' : 'Card PNG'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopy(combo)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border gold-border-strong bg-white px-3.5 py-2.5 text-[0.72rem] font-medium uppercase tracking-[0.07em] text-ink hover:border-gold hover:text-gold-deep sm:px-4 sm:text-[0.74rem]"
                  >
                    <Copy className="h-3.5 w-3.5 text-gold-deep" /> Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => onShare(combo)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border gold-border-strong bg-white px-3.5 py-2.5 text-[0.72rem] font-medium uppercase tracking-[0.07em] text-ink hover:border-gold hover:text-gold-deep sm:px-4 sm:text-[0.74rem]"
                  >
                    <Share2 className="h-3.5 w-3.5 text-gold-deep" /> Share
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
