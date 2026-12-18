import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  ArrowRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FlaskConical,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { WORLD_SIGNATURES, type WorldSignature } from '../data/worldSignatures';
import type { LabState } from '../types/coffee';
import { downloadRecipeCard } from '../utils/exportRecipeCard';
import { mapWorldSignatureToLabState } from '../utils/pairingEngine';
import { CupIllustration } from './CupIllustration';
import { ScrollTextReveal } from './ScrollTextReveal';

interface WorldSignaturesSectionProps {
  onNotify: (msg: string) => void;
  isSignatureSaved?: (id: string) => boolean;
  onToggleSaveSignature?: (id: string) => void;
  onTryInLab?: (lab: LabState, label: string) => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface WorldSignatureCardProps {
  sig: WorldSignature;
  index: number;
  saved: boolean;
  onSelect: (sig: WorldSignature) => void;
  onToggleSave?: (id: string) => void;
  onTryInLab?: (sig: WorldSignature) => void;
}

const WorldSignatureCard = memo(function WorldSignatureCard({
  sig,
  index,
  saved,
  onSelect,
  onToggleSave,
  onTryInLab,
}: WorldSignatureCardProps) {
  return (
    <motion.article
      role="button"
      tabIndex={0}
      aria-label={`Open full recipe for ${sig.name}`}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.4, delay: (index % 4) * 0.05, ease: EASE_OUT }}
      onClick={() => onSelect(sig)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(sig);
        }
      }}
      className="perf-card group flex cursor-pointer flex-col overflow-hidden rounded-[20px] border gold-border bg-white transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-gold hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)]"
    >
      <div className="cup-stage relative grid h-[170px] place-items-center border-b gold-border">
        <span className="absolute left-3 top-3 rounded-full border gold-border bg-white/95 px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-gold-deep">
          {sig.serve}
        </span>
        {onToggleSave && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.84 }}
            animate={saved ? { scale: [1, 1.18, 1] } : { scale: 1 }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
            aria-label={`${saved ? 'Remove' : 'Save'} ${sig.name}`}
            aria-pressed={saved}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(sig.id);
            }}
            className={`absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full border transition-colors duration-200 ${
              saved
                ? 'border-gold bg-gold text-white shadow-[0_4px_14px_rgba(184,147,74,0.38)]'
                : 'gold-border bg-white/95 text-ink-muted hover:border-gold hover:text-gold-deep'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" fill={saved ? 'currentColor' : 'none'} strokeWidth={1.8} />
          </motion.button>
        )}
        <span className="absolute bottom-2.5 right-3 text-[0.68rem] font-medium tabular-nums text-ink-muted">
          {sig.volume} ml
        </span>
        <div className="transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
          <CupIllustration
            layers={sig.layers}
            cupShape={sig.cupShape}
            garnish={sig.cupGarnish}
            showSteam={sig.serve === 'Hot'}
            showFizz={sig.id === 'mazagran'}
            label={`${sig.name} illustration`}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4.5">
        <span className="text-[0.63rem] font-semibold uppercase tracking-[0.15em] text-gold-deep">
          {sig.country}
        </span>
        <h4 className="font-serif text-[1.4rem] font-medium leading-tight text-ink transition-colors group-hover:text-gold-deep">
          {sig.name}
        </h4>
        <span className="font-serif text-[0.86rem] italic text-ink-muted">
          {sig.localName}
        </span>
        <p className="mt-1 line-clamp-3 text-[0.8rem] leading-[1.52] text-ink-muted">
          {sig.summary}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 border-t gold-border pt-3">
          {onTryInLab ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTryInLab(sig);
              }}
              className="inline-flex items-center gap-1 rounded-full border gold-border-strong bg-gold-pale px-2.5 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.08em] text-gold-deep transition-colors hover:border-gold hover:text-ink active:scale-[0.97]"
            >
              <FlaskConical className="h-3 w-3" /> Try in Lab
            </button>
          ) : (
            <span className="text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-gold-deep">
              Full Recipe
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-gold-deep">
            Method
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </motion.article>
  );
});

export const WorldSignaturesSection = memo(function WorldSignaturesSection({
  onNotify,
  isSignatureSaved,
  onToggleSaveSignature,
  onTryInLab,
}: WorldSignaturesSectionProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [region, setRegion] = useState<'All' | 'Asia' | 'Europe'>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);

  // Support deep-link /pairings?signature=<id>#world-signatures from SavedDrawer or Command Palette
  const signatureParam = searchParams.get('signature');
  useEffect(() => {
    if (signatureParam && WORLD_SIGNATURES.some((w) => w.id === signatureParam)) {
      setSelectedId(signatureParam);
      setRegion('All');
    }
  }, [signatureParam]);

  const filtered = useMemo(() => {
    if (region === 'All') return WORLD_SIGNATURES;
    return WORLD_SIGNATURES.filter((w) => w.region === region);
  }, [region]);

  const selectedIndex = selectedId ? filtered.findIndex((w) => w.id === selectedId) : -1;
  const selected =
    selectedIndex >= 0
      ? filtered[selectedIndex]
      : selectedId
        ? WORLD_SIGNATURES.find((w) => w.id === selectedId) ?? null
        : null;

  const openSignature = useCallback(
    (sig: WorldSignature) => {
      setSelectedId(sig.id);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('signature', sig.id);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const closeSignature = useCallback(() => {
    setSelectedId(null);
    setSearchParams(
      (prev) => {
        if (!prev.has('signature')) return prev;
        const next = new URLSearchParams(prev);
        next.delete('signature');
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  const step = useCallback(
    (delta: number) => {
      const list = selectedIndex >= 0 ? filtered : WORLD_SIGNATURES;
      const cur = Math.max(0, list.findIndex((w) => w.id === selectedId));
      openSignature(list[(cur + delta + list.length) % list.length]);
    },
    [filtered, openSignature, selectedId, selectedIndex]
  );

  const handleTrySignatureInLab = useCallback(
    (sig: WorldSignature) => {
      if (!onTryInLab) return;
      closeSignature();
      onTryInLab(mapWorldSignatureToLabState(sig), sig.name);
    },
    [closeSignature, onTryInLab]
  );

  useEffect(() => {
    if (!selected) return;
    document.body.classList.add('modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSignature();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('modal-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [closeSignature, selected, step]);

  const handleCopy = async (sig: WorldSignature) => {
    const text = [
      `${sig.name} (${sig.localName} — ${sig.country})`,
      `• Bean: ${sig.bean} · ${sig.roast}`,
      ...sig.recipe.map(([k, v]) => `• ${k}: ${v}`),
      `• Tip: ${sig.proTip}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      onNotify(`Copied "${sig.name}" recipe`);
    } catch {
      onNotify('Copy unavailable in this browser');
    }
  };

  const handleDownload = async (sig: WorldSignature) => {
    setExportingId(sig.id);
    try {
      await downloadRecipeCard({
        eyebrow: `${sig.country} · ${sig.serve}`,
        title: sig.name,
        subtitle: sig.summary,
        volumeLabel: `${sig.volume} ml · ${sig.localName}`,
        layers: sig.layers,
        specs: sig.recipe.slice(0, 4),
        notes: [sig.proTip, `Best served with ${sig.foodPairings.join(', ')}.`],
        filename: `aurea-world-${sig.id}`,
      });
      onNotify(`Downloaded "${sig.name}" PNG card`);
    } catch {
      onNotify('Could not export card in this browser');
    } finally {
      setExportingId(null);
    }
  };

  const selectedSaved = Boolean(selected && isSignatureSaved?.(selected.id));

  return (
    <section id="world-signatures" className="scroll-mt-36 pt-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.48, ease: EASE_OUT }}
        className="mb-8 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end"
      >
        <div>
          <span className="eyebrow-rule mb-2 inline-flex items-center gap-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
            Heritage Deck · {WORLD_SIGNATURES.length} Iconic Recipes
          </span>
          <ScrollTextReveal
            as="h3"
            text="World Iced &"
            accent="Heritage Signatures"
            className="font-serif text-[clamp(2.1rem,3.6vw,3rem)] font-normal leading-[1.08] text-ink"
          />
        </div>
        <p className="max-w-[440px] text-[0.92rem] leading-[1.65] text-ink-muted">
          From Hanoi’s egg coffee and Huế salted cream to Greek freddo, Lisbon’s mazagran, and
          Viennese einspänner — bookmark favorites or load any cup straight into the Pairing Lab.
        </p>
      </motion.div>

      {/* Region Filter Pills */}
      <div className="mobile-pill-rail mb-7 gap-2" role="tablist" aria-label="Filter heritage coffees">
        {(['All', 'Asia', 'Europe'] as const).map((r) => {
          const count =
            r === 'All' ? WORLD_SIGNATURES.length : WORLD_SIGNATURES.filter((w) => w.region === r).length;
          const active = region === r;
          return (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setRegion(r)}
              className={`relative shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[0.76rem] font-medium transition-colors ${
                active
                  ? 'text-white'
                  : 'border gold-border bg-white text-ink-secondary hover:border-gold hover:text-gold-deep'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="world-region-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="gold-gradient absolute inset-0 rounded-full shadow-[0_6px_16px_rgba(184,147,74,0.24)]"
                />
              )}
              <span className="relative z-10">
                {r} <span className="opacity-75">({count})</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Clickable Heritage Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={region}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {filtered.map((sig, idx) => (
            <WorldSignatureCard
              key={sig.id}
              sig={sig}
              index={idx}
              saved={Boolean(isSignatureSaved?.(sig.id))}
              onSelect={openSignature}
              onToggleSave={onToggleSaveSignature}
              onTryInLab={onTryInLab ? handleTrySignatureInLab : undefined}
            />
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Detail Bottom-Sheet / Modal */}
      <AnimatePresence>
        {selected && (
          <div
            className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-5"
            role="dialog"
            aria-modal="true"
            aria-labelledby="world-sig-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeSignature}
              className="modal-backdrop-surface absolute inset-0"
            />
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 24, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.99 }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className="relative max-h-[92dvh] w-full max-w-[900px] overflow-y-auto overscroll-contain rounded-t-[24px] border border-b-0 gold-border-strong bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_28px_72px_rgba(0,0,0,0.28)] sm:max-h-[calc(100dvh-40px)] sm:rounded-[22px] sm:border-b sm:pb-0"
            >
              <div className="sticky top-0 z-20 border-b gold-border bg-white/98">
                <div className="flex justify-center pt-2 sm:hidden" aria-hidden="true">
                  <span className="h-1 w-10 rounded-full bg-gold/35" />
                </div>
                <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-7 sm:py-3.5">
                  <span className="min-w-0 truncate rounded-full border gold-border-strong bg-gold-pale px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-gold-deep sm:px-3 sm:text-[0.65rem] sm:tracking-[0.14em]">
                    {selected.country} · {selected.serve}
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous heritage recipe"
                    className="grid h-8 w-8 place-items-center rounded-full border gold-border bg-pearl text-ink-secondary hover:border-gold"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next heritage recipe"
                    className="grid h-8 w-8 place-items-center rounded-full border gold-border bg-pearl text-ink-secondary hover:border-gold"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={closeSignature}
                    aria-label="Close recipe dialog"
                    className="ml-1 grid h-8 w-8 place-items-center rounded-full border gold-border-strong bg-white text-ink hover:border-gold hover:bg-gold-pale"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-[0.76fr_1.24fr]">
                <div className="cup-stage flex flex-col items-center gap-5 border-b gold-border p-5 sm:p-8 md:border-b-0 md:border-r">
                  <CupIllustration
                    layers={selected.layers}
                    cupShape={selected.cupShape}
                    garnish={selected.cupGarnish}
                    size="large"
                    showSteam={selected.serve === 'Hot'}
                    showFizz={selected.id === 'mazagran'}
                    label={`${selected.name} detailed glass`}
                  />

                  <div className="w-full space-y-2">
                    <div className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                      Ingredients ({selected.volume} ml)
                    </div>
                    {selected.recipe.map(([k, v]) => (
                      <div
                        key={k}
                        className="flex items-center justify-between gap-2 rounded-[10px] border gold-border bg-white px-3.5 py-2 text-[0.8rem]"
                      >
                        <span className="text-ink">{k}</span>
                        <span className="font-semibold tabular-nums text-gold-deep">{v}</span>
                      </div>
                    ))}
                  </div>

                  <div className="w-full space-y-2 border-t gold-border pt-4">
                    {Object.entries(selected.tasting).map(([k, v], idx) => (
                      <div key={k} className="grid grid-cols-[78px_1fr_30px] items-center gap-2 text-[0.73rem]">
                        <span className="text-ink-muted">{k}</span>
                        <div className="h-[5px] overflow-hidden rounded-full bg-white">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: v / 100 }}
                            transition={{ duration: 0.5, delay: 0.08 + idx * 0.045, ease: EASE_OUT }}
                            className="gold-bar h-full w-full origin-left rounded-full will-change-transform"
                          />
                        </div>
                        <span className="text-right font-semibold tabular-nums text-gold-deep">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-5 p-5 pb-[calc(24px+env(safe-area-inset-bottom))] sm:p-8">
                  <div>
                    <span className="font-serif text-[1rem] italic text-gold-deep">
                      {selected.localName}
                    </span>
                    <h2 id="world-sig-title" className="font-serif text-[2.3rem] font-medium leading-[1.08] text-ink">
                      {selected.name}
                    </h2>
                    <p className="mt-2 text-[0.92rem] leading-[1.65] text-ink-secondary">
                      {selected.summary}
                    </p>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <div className="rounded-[10px] border gold-border bg-pearl px-3.5 py-2.5">
                      <span className="block text-[0.62rem] uppercase tracking-[0.14em] text-ink-muted">
                        Recommended Bean
                      </span>
                      <span className="text-[0.84rem] font-medium text-ink">
                        {selected.bean} ({selected.roast})
                      </span>
                    </div>
                    <div className="rounded-[10px] border gold-border bg-pearl px-3.5 py-2.5">
                      <span className="block text-[0.62rem] uppercase tracking-[0.14em] text-ink-muted">
                        Finish / Garnish
                      </span>
                      <span className="text-[0.84rem] font-medium text-ink">{selected.garnishLabel}</span>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                      How to Prepare
                    </h3>
                    <ol className="grid gap-2">
                      {selected.steps.map((s, i) => (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.28, delay: 0.06 + i * 0.045, ease: EASE_OUT }}
                          className="flex items-start gap-3 rounded-[10px] border gold-border bg-pearl px-3.5 py-2.5 text-[0.82rem] leading-[1.52] text-ink-secondary"
                        >
                          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold text-[0.64rem] font-semibold tabular-nums text-white">
                            {i + 1}
                          </span>
                          <span>{s}</span>
                        </motion.li>
                      ))}
                    </ol>
                  </div>

                  <div className="border-l-2 border-gold bg-pearl px-3.5 py-2.5 text-[0.8rem] text-ink-secondary">
                    <strong className="text-gold-deep">Barista Tip:</strong> {selected.proTip}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {selected.foodPairings.map((f) => (
                      <span key={f} className="rounded-full border gold-border bg-white px-3 py-1 text-[0.75rem] text-ink-secondary">
                        {f}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-t gold-border pt-4 sm:flex sm:flex-wrap sm:gap-2.5">
                    {onToggleSaveSignature && (
                      <button
                        type="button"
                        onClick={() => onToggleSaveSignature(selected.id)}
                        className="gold-gradient gold-shadow col-span-2 inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[0.74rem] font-medium uppercase tracking-[0.07em] text-white sm:col-span-1"
                      >
                        <Bookmark className="h-3.5 w-3.5" fill={selectedSaved ? 'currentColor' : 'none'} />
                        {selectedSaved ? 'Saved Heritage' : 'Save Heritage'}
                      </button>
                    )}
                    {onTryInLab && (
                      <button
                        type="button"
                        onClick={() => handleTrySignatureInLab(selected)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border gold-border-strong bg-gold-pale px-3.5 py-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.07em] text-gold-deep hover:border-gold hover:text-ink sm:px-4 sm:text-[0.74rem]"
                      >
                        <FlaskConical className="h-3.5 w-3.5" /> Try in Lab
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopy(selected)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border gold-border-strong bg-white px-3.5 py-2.5 text-[0.72rem] font-medium uppercase tracking-[0.07em] text-ink hover:border-gold hover:text-gold-deep sm:px-4 sm:text-[0.74rem]"
                    >
                      <Copy className="h-3.5 w-3.5 text-gold-deep" /> Copy
                    </button>
                    <button
                      type="button"
                      disabled={exportingId === selected.id}
                      onClick={() => handleDownload(selected)}
                      className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-full border gold-border bg-pearl px-4 py-2.5 text-[0.72rem] font-medium uppercase tracking-[0.07em] text-gold-deep hover:border-gold hover:bg-gold-pale hover:text-ink disabled:opacity-60 sm:col-span-1 sm:text-[0.74rem]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {exportingId === selected.id ? 'Saving PNG…' : 'Card PNG'}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
});
