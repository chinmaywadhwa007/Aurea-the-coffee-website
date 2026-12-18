import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowRight, Copy, Download, Droplets } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ESPRESSO_TONICS,
  TONIC_FAMILIES,
  type EspressoTonicCombo,
  type TonicFamily,
} from '../data/espressoTonics';
import { downloadRecipeCard } from '../utils/exportRecipeCard';
import { CupIllustration } from './CupIllustration';
import { TonicDetailModal } from './TonicDetailModal';

interface EspressoTonicSectionProps {
  onNotify: (msg: string) => void;
}

export function EspressoTonicSection({ onNotify }: EspressoTonicSectionProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [family, setFamily] = useState<'All' | TonicFamily>('All');
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Support deep-link /pairings?tonic=<id>#espresso-tonics from Command Palette or shared links
  const tonicParam = searchParams.get('tonic');
  useEffect(() => {
    if (tonicParam && ESPRESSO_TONICS.some((t) => t.id === tonicParam)) {
      setSelectedId(tonicParam);
      setFamily('All');
    }
  }, [tonicParam]);

  const filtered = useMemo(() => {
    if (family === 'All') return ESPRESSO_TONICS;
    return ESPRESSO_TONICS.filter((c) => c.family === family);
  }, [family]);

  const selectedIndex = selectedId ? filtered.findIndex((c) => c.id === selectedId) : -1;
  const selectedCombo =
    selectedIndex >= 0
      ? filtered[selectedIndex]
      : selectedId
        ? ESPRESSO_TONICS.find((c) => c.id === selectedId) ?? null
        : null;

  const openCombo = (combo: EspressoTonicCombo) => {
    setSelectedId(combo.id);
    const next = new URLSearchParams(searchParams);
    next.set('tonic', combo.id);
    setSearchParams(next, { replace: true });
  };

  const closeCombo = () => {
    setSelectedId(null);
    if (searchParams.has('tonic')) {
      const next = new URLSearchParams(searchParams);
      next.delete('tonic');
      setSearchParams(next, { replace: true });
    }
  };

  const stepCombo = (delta: number) => {
    const list = selectedIndex >= 0 ? filtered : ESPRESSO_TONICS;
    const current = Math.max(0, list.findIndex((c) => c.id === selectedId));
    const nextCombo = list[(current + delta + list.length) % list.length];
    openCombo(nextCombo);
  };

  const handleCopy = async (combo: EspressoTonicCombo) => {
    const lines = [
      `${combo.name} (${combo.family})`,
      `• Bean: ${combo.bean} · ${combo.roast}`,
      ...combo.recipe.map(([k, v]) => `• ${k}: ${v}`),
      `• Garnish: ${combo.garnishLabel}`,
      `• Build tip: Pour chilled espresso slowly over the back of a spoon onto ice-packed tonic.`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      onNotify(`Copied "${combo.name}" recipe`);
    } catch {
      onNotify('Copy unavailable in this browser');
    }
  };

  const handleDownload = async (combo: EspressoTonicCombo) => {
    setExportingId(combo.id);
    try {
      await downloadRecipeCard({
        eyebrow: `Espresso Tonic · ${combo.family}`,
        title: combo.name,
        subtitle: combo.description,
        volumeLabel: `${combo.volume} ml · Chilled · Zero Dairy`,
        layers: combo.layers,
        specs: combo.recipe.slice(0, 4),
        notes: [
          `Best with ${combo.bean} (${combo.roast}).`,
          `Garnish with ${combo.garnishLabel.toLowerCase()}. Ideal for ${combo.bestTime.toLowerCase()}.`,
        ],
        filename: `aurea-tonic-${combo.id}`,
      });
      onNotify(`Downloaded "${combo.name}" PNG card`);
    } catch {
      onNotify('Could not export card in this browser');
    } finally {
      setExportingId(null);
    }
  };

  const families: Array<'All' | TonicFamily> = ['All', ...TONIC_FAMILIES];

  return (
    <section id="espresso-tonics" className="scroll-mt-24 pt-16">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <span className="eyebrow-rule mb-2 inline-flex items-center gap-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
            Sparkling Collection · {ESPRESSO_TONICS.length} Recipes
          </span>
          <h3 className="font-serif text-[clamp(2.1rem,3.6vw,3rem)] font-normal leading-[1.08] text-ink">
            Every Espresso <em className="italic text-gold-deep">Tonic Combination</em>
          </h3>
        </div>
        <p className="max-w-[440px] text-[0.92rem] leading-[1.65] text-ink-muted">
          Click any card to open full ingredient ratios, step-by-step layering instructions,
          tasting balance bars, food pairings, and barista tips.
        </p>
      </div>

      {/* Golden Ratio Baristas' Rule Callout */}
      <div className="soft-card-shadow corner-frame mb-8 grid gap-5 rounded-[20px] border gold-border-strong bg-white p-6 md:grid-cols-[1.2fr_1fr]">
        <div>
          <span className="mb-1.5 inline-flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
            <Droplets className="h-3.5 w-3.5" /> The Perfect Layer Formula
          </span>
          <p className="text-[0.9rem] leading-[1.65] text-ink-secondary">
            Always follow a <strong className="text-ink">3 : 1 tonic-to-espresso ratio</strong>:
            pack a tall glass to the brim with large clear ice, add chilled tonic + syrup/juice
            first, then pour espresso <strong className="text-ink">slowly over the back of a spoon</strong>{' '}
            so dramatic amber layers float cleanly without foaming over.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 self-center">
          {[
            ['3 : 1', 'Tonic : Shot'],
            ['4°C', 'Ice Cold'],
            ['Zero', 'Dairy Rule'],
          ].map(([val, label]) => (
            <div key={label} className="rounded-[12px] border gold-border bg-pearl px-3 py-3 text-center">
              <span className="block font-serif text-[1.45rem] font-semibold leading-none tabular-nums text-ink">
                {val}
              </span>
              <span className="mt-1 block text-[0.62rem] uppercase tracking-[0.12em] text-gold-deep">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Family Filter Pills */}
      <div
        className="mobile-pill-rail mb-7 gap-2 sm:mb-8"
        role="tablist"
        aria-label="Filter espresso tonic combinations"
      >
        {families.map((fam) => {
          const count =
            fam === 'All'
              ? ESPRESSO_TONICS.length
              : ESPRESSO_TONICS.filter((c) => c.family === fam).length;
          const active = family === fam;
          return (
            <button
              key={fam}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFamily(fam)}
              className={`relative shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[0.75rem] font-medium transition-colors duration-200 sm:text-[0.76rem] ${
                active
                  ? 'text-white'
                  : 'border gold-border bg-white text-ink-secondary hover:border-gold hover:text-gold-deep'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="tonic-family-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="gold-gradient absolute inset-0 rounded-full shadow-[0_6px_16px_rgba(184,147,74,0.28)]"
                />
              )}
              <span className="relative z-10">
                {fam} <span className="opacity-75">({count})</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Clickable Espresso Tonic Cards Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={family}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
        {filtered.map((combo) => (
          <article
            key={combo.id}
            role="button"
            tabIndex={0}
            aria-label={`Open full details for ${combo.name}`}
            onClick={() => openCombo(combo)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openCombo(combo);
              }
            }}
            className="group flex cursor-pointer flex-col overflow-hidden rounded-[20px] border gold-border bg-white transition-all duration-200 hover:-translate-y-1 hover:border-gold hover:shadow-[0_14px_34px_rgba(30,27,24,0.08)]"
          >
            <div className="cup-stage relative grid h-[178px] place-items-center border-b gold-border">
              <span className="absolute left-3.5 top-3.5 rounded-full border gold-border bg-white/95 px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-gold-deep">
                {combo.family}
              </span>
              <span className="absolute bottom-3 right-3.5 text-[0.68rem] font-medium tabular-nums text-ink-muted">
                {combo.volume} ml
              </span>
              <div className="transition-transform duration-300 group-hover:-translate-y-1">
                <CupIllustration
                  layers={combo.layers}
                  cupShape="tallGlass"
                  garnish={combo.cupGarnish}
                  showSteam={false}
                  showFizz
                  label={`${combo.name} layered glass`}
                />
              </div>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-5">
              <div>
                <span className="text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                  {combo.styleTag}
                </span>
                <h4 className="mt-0.5 font-serif text-[1.48rem] font-medium leading-tight text-ink transition-colors group-hover:text-gold-deep">
                  {combo.name}
                </h4>
                <p className="mt-1.5 text-[0.82rem] leading-[1.56] text-ink-muted">
                  {combo.description}
                </p>
              </div>

              <div className="border-l-2 border-gold bg-pearl px-3 py-2 text-[0.76rem] leading-[1.45] text-ink-secondary">
                {combo.formula}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {combo.notes.map((n) => (
                  <span
                    key={n}
                    className="rounded-full border gold-border bg-pearl px-2.5 py-0.5 text-[0.69rem] text-ink-secondary"
                  >
                    {n}
                  </span>
                ))}
              </div>

              <div className="mt-auto border-t gold-border pt-3 text-[0.74rem] text-ink-muted">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="truncate font-medium text-ink">{combo.bean}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-gold-deep transition-all group-hover:gap-1.5">
                    Details <ArrowRight className="h-3 w-3" />
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(combo);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border gold-border-strong bg-white px-3 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-ink hover:border-gold hover:text-gold-deep"
                  >
                    <Copy className="h-3 w-3 text-gold-deep" /> Copy
                  </button>
                  <button
                    type="button"
                    disabled={exportingId === combo.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownload(combo);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border gold-border bg-pearl px-3 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-gold-deep hover:border-gold hover:bg-gold-pale hover:text-ink disabled:opacity-60"
                  >
                    <Download className="h-3 w-3" />
                    {exportingId === combo.id ? 'Saving…' : 'Card PNG'}
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
        </motion.div>
      </AnimatePresence>

      {/* Full Espresso Tonic Detail Modal */}
      <TonicDetailModal
        combo={selectedCombo}
        indexLabel={
          selectedIndex >= 0
            ? `${selectedIndex + 1} of ${filtered.length}`
            : selectedCombo
              ? `${ESPRESSO_TONICS.findIndex((c) => c.id === selectedCombo.id) + 1} of ${ESPRESSO_TONICS.length}`
              : undefined
        }
        onClose={closeCombo}
        onPrev={() => stepCombo(-1)}
        onNext={() => stepCombo(1)}
        onCopy={handleCopy}
        onDownload={handleDownload}
        isExporting={Boolean(selectedCombo && exportingId === selectedCombo.id)}
      />
    </section>
  );
}
