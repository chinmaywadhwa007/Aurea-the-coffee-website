import { memo, useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MILK_PROFILES } from '../data/milkGuide';
import type { LabState } from '../types/coffee';
import { mapMilkToLabState } from '../utils/pairingEngine';
import { AnimatedNumber } from './AnimatedNumber';
import { LuxurySelect, type LuxurySelectOption } from './LuxurySelect';
import { ScrollTextReveal } from './ScrollTextReveal';

const MILK_SELECT_OPTIONS: readonly LuxurySelectOption[] = MILK_PROFILES.map((m) => ({
  value: m.id,
  label: m.name,
  meta: `${m.type} · Max ${m.steamTemp}`,
  swatch: m.swatch,
}));

interface MilkLabSectionProps {
  onTryMilkInLab?: (lab: LabState, label: string) => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const MilkLabSection = memo(function MilkLabSection({ onTryMilkInLab }: MilkLabSectionProps) {
  const [filter, setFilter] = useState<'All' | 'Dairy' | 'Plant-Based'>('All');
  const [compareA, setCompareA] = useState('whole');
  const [compareB, setCompareB] = useState('oat');

  const visible =
    filter === 'All' ? MILK_PROFILES : MILK_PROFILES.filter((m) => m.type === filter);

  const milkA = MILK_PROFILES.find((m) => m.id === compareA) ?? MILK_PROFILES[0];
  const milkB = MILK_PROFILES.find((m) => m.id === compareB) ?? MILK_PROFILES[1];
  const metrics = ['Frothability', 'Sweetness', 'Creaminess', 'Bean Clarity'] as const;

  return (
    <section id="milk-lab" className="scroll-mt-36 pt-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.48, ease: EASE_OUT }}
        className="mb-8 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end"
      >
        <div>
          <span className="eyebrow-rule mb-2 inline-flex items-center gap-2.5 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
            Texture &amp; Chemistry · 6 Milks
          </span>
          <ScrollTextReveal
            as="h3"
            text="Milk &"
            accent="Plant-Milk Lab"
            className="font-serif text-[clamp(2.1rem,3.6vw,3rem)] font-normal leading-[1.08] text-ink"
          />
        </div>
        <p className="max-w-[440px] text-[0.92rem] leading-[1.65] text-ink-muted">
          Compare frothability, sweetness, steam-temp limits, and which coffees each milk elevates
          or quietly mutes.
        </p>
      </motion.div>

      {/* Filter Pills */}
      <div className="mobile-pill-rail mb-7 gap-2" role="tablist" aria-label="Filter milk types">
        {(['All', 'Dairy', 'Plant-Based'] as const).map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab)}
              className={`relative shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[0.76rem] font-medium transition-colors ${
                active
                  ? 'text-white'
                  : 'border gold-border bg-white text-ink-secondary hover:border-gold hover:text-gold-deep'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="milk-filter-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="gold-gradient absolute inset-0 rounded-full shadow-[0_6px_16px_rgba(184,147,74,0.24)]"
                />
              )}
              <span className="relative z-10">{tab}</span>
            </button>
          );
        })}
      </div>

      {/* Milk Profile Cards */}
      <AnimatePresence mode="wait">
        <motion.div
          key={filter}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
          className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visible.map((milk, idx) => (
            <motion.article
              key={milk.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.42, delay: (idx % 3) * 0.055, ease: EASE_OUT }}
              className="perf-card group flex flex-col gap-3.5 rounded-[20px] border gold-border bg-white p-5 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-gold hover:shadow-[0_14px_32px_rgba(0,0,0,0.08)] sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className="h-9 w-9 shrink-0 rounded-full border gold-border-strong shadow-inner transition-transform duration-300 group-hover:scale-105"
                    style={{ backgroundColor: milk.swatch }}
                    aria-hidden="true"
                  />
                  <div>
                    <h4 className="font-serif text-[1.45rem] font-medium leading-none text-ink transition-colors group-hover:text-gold-deep">
                      {milk.name}
                    </h4>
                    <span className="mt-1 block text-[0.68rem] uppercase tracking-[0.12em] text-gold-deep">
                      {milk.type} · Max {milk.steamTemp}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-[0.83rem] leading-[1.58] text-ink-secondary">{milk.summary}</p>

              <div className="grid gap-2">
                {metrics.map((label, mIdx) => (
                  <div key={label} className="grid grid-cols-[84px_1fr_30px] items-center gap-2 text-[0.72rem]">
                    <span className="text-ink-muted">{label}</span>
                    <div className="h-[5px] overflow-hidden rounded-full border border-gold/15 bg-champagne">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: milk.metrics[label] / 100 }}
                        viewport={{ once: true, amount: 'some' }}
                        transition={{
                          duration: 0.58,
                          delay: (idx % 3) * 0.05 + mIdx * 0.04,
                          ease: EASE_OUT,
                        }}
                        className="gold-bar h-full w-full origin-left rounded-full will-change-transform"
                      />
                    </div>
                    <span className="text-right font-semibold tabular-nums text-gold-deep">
                      {milk.metrics[label]}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid gap-2 border-t gold-border pt-3 text-[0.77rem]">
                <div>
                  <span className="font-semibold text-ink">Elevates:</span>{' '}
                  <span className="text-ink-secondary">{milk.elevates.join(', ')}</span>
                </div>
                <div>
                  <span className="font-semibold text-ink">Mutes:</span>{' '}
                  <span className="text-ink-muted">{milk.mutes.join(', ')}</span>
                </div>
              </div>

              <div className="mt-auto space-y-3">
                <div className="border-l-2 border-gold bg-pearl px-3 py-2 text-[0.75rem] leading-[1.48] text-ink-secondary">
                  {milk.baristaTip}
                </div>
                {onTryMilkInLab && (
                  <button
                    type="button"
                    onClick={() => onTryMilkInLab(mapMilkToLabState(milk.id), milk.name)}
                    className="inline-flex items-center gap-1.5 rounded-full border gold-border bg-pearl px-3.5 py-1.5 text-[0.71rem] font-medium text-gold-deep transition-[transform,border-color,background-color,color] duration-200 hover:border-gold hover:bg-gold-pale hover:text-ink active:scale-[0.97]"
                  >
                    <FlaskConical className="h-3 w-3" />
                    Try {milk.name} in Lab →
                  </button>
                )}
              </div>
            </motion.article>
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Quick Side-by-Side Milk Duel */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
        className="soft-card-shadow corner-frame rounded-[22px] border gold-border-strong bg-white p-5 sm:p-8"
      >
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <ScrollTextReveal
            as="h4"
            text="Side-by-Side"
            accent="Milk Comparison"
            className="font-serif text-[1.75rem] font-medium text-ink"
          />
          <span className="text-[0.8rem] text-ink-muted">Pick any two milks to compare side by side</span>
        </div>

        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          <LuxurySelect
            ariaLabel="Select first milk to compare"
            variant="pill"
            value={compareA}
            options={MILK_SELECT_OPTIONS}
            onChange={setCompareA}
          />
          <LuxurySelect
            ariaLabel="Select second milk to compare"
            variant="pill"
            value={compareB}
            options={MILK_SELECT_OPTIONS}
            onChange={setCompareB}
          />
        </div>

        <div className="grid gap-4">
          {metrics.map((metric) => {
            const valA = milkA.metrics[metric];
            const valB = milkB.metrics[metric];
            return (
              <div key={metric} className="grid gap-1.5">
                <div className="flex flex-col gap-0.5 text-[0.74rem] sm:flex-row sm:items-baseline sm:justify-between sm:gap-2 sm:text-[0.76rem]">
                  <span className="text-center text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-ink-muted sm:order-2 sm:text-[0.74rem]">
                    {metric}
                  </span>
                  <div className="flex items-baseline justify-between gap-2 sm:contents">
                    <span
                      className={`truncate tabular-nums transition-opacity duration-200 sm:order-1 ${
                        valA >= valB ? 'font-semibold text-gold-deep' : 'font-medium text-ink-muted'
                      }`}
                    >
                      {milkA.name} · <AnimatedNumber value={valA} />
                    </span>
                    <span
                      className={`truncate text-right tabular-nums transition-opacity duration-200 sm:order-3 ${
                        valB >= valA ? 'font-semibold text-ink' : 'font-medium text-ink-muted'
                      }`}
                    >
                      <AnimatedNumber value={valB} /> · {milkB.name}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex h-2 overflow-hidden rounded-full bg-champagne">
                    <motion.div
                      initial={false}
                      animate={{ scaleX: valA / 100 }}
                      transition={{ duration: 0.48, ease: EASE_OUT }}
                      className="gold-bar-rtl h-full w-full origin-right rounded-full will-change-transform"
                    />
                  </div>
                  <div className="flex h-2 overflow-hidden rounded-full bg-champagne">
                    <motion.div
                      initial={false}
                      animate={{ scaleX: valB / 100 }}
                      transition={{ duration: 0.48, ease: EASE_OUT }}
                      className="h-full w-full origin-left rounded-full bg-ink-secondary will-change-transform"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {onTryMilkInLab && (
          <div className="mt-6 grid grid-cols-1 gap-2 border-t gold-border pt-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-2.5">
            <button
              type="button"
              onClick={() => onTryMilkInLab(mapMilkToLabState(milkA.id), milkA.name)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border gold-border-strong bg-gold-pale px-4 py-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.07em] text-gold-deep transition-[transform,border-color,color] duration-200 hover:-translate-y-0.5 hover:border-gold hover:text-ink active:scale-[0.97] sm:py-2"
            >
              <FlaskConical className="h-3.5 w-3.5" /> Try {milkA.name} in Lab
            </button>
            <button
              type="button"
              onClick={() => onTryMilkInLab(mapMilkToLabState(milkB.id), milkB.name)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border gold-border-strong bg-pearl px-4 py-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.07em] text-ink transition-[transform,border-color,color] duration-200 hover:-translate-y-0.5 hover:border-gold hover:text-gold-deep active:scale-[0.97] sm:py-2"
            >
              <FlaskConical className="h-3.5 w-3.5 text-gold-deep" /> Try {milkB.name} in Lab
            </button>
          </div>
        )}
      </motion.div>
    </section>
  );
});
