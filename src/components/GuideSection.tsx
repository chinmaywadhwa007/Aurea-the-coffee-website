import { memo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GRIND_SIZES, ROAST_LEVELS } from '../data/coffeeData';
import type { RoastId } from '../types/coffee';
import { ScrollTextReveal } from './ScrollTextReveal';

function GrindScatter({ count, radius }: { count: number; radius: number }) {
  const goldenAngle = 2.3999632;
  return (
    <svg width={60} height={60} viewBox="0 0 60 60" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const r = Math.sqrt((i + 0.6) / count) * (24 - radius * 0.5);
        const theta = i * goldenAngle;
        const cx = 30 + r * Math.cos(theta);
        const cy = 30 + r * Math.sin(theta);
        const fill = i % 3 === 0 ? '#B8934A' : i % 2 === 0 ? '#6E4728' : '#3C2416';
        return <circle key={i} cx={cx.toFixed(1)} cy={cy.toFixed(1)} r={radius} fill={fill} />;
      })}
    </svg>
  );
}

interface GuideSectionProps {
  hideHeader?: boolean;
}

export const GuideSection = memo(function GuideSection({ hideHeader = false }: GuideSectionProps) {
  const [roastId, setRoastId] = useState<RoastId>('medium');
  const current = ROAST_LEVELS.find((r) => r.id === roastId) ?? ROAST_LEVELS[1];

  return (
    <section id="guide" className={`scroll-mt-36 relative ${hideHeader ? 'py-12 sm:py-16' : 'py-20 sm:py-24'}`}>
      <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
        {!hideHeader && (
          <div className="mb-12 flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
            <div className="max-w-[620px]">
              <span className="mb-2.5 block font-serif text-[1rem] tracking-[0.14em] text-gold-deep">
                04 — Craft Fundamentals
              </span>
              <h2 className="font-serif text-[clamp(2.25rem,3.9vw,3.3rem)] font-normal leading-[1.08] tracking-[-0.015em] text-ink">
                Roast Spectrum &amp; <em className="italic text-gold-deep">Grind Guide</em>
              </h2>
            </div>
            <p className="max-w-[440px] text-[0.98rem] leading-[1.7] text-ink-muted">
              The same single-origin bean tastes floral at a light roast and bittersweet at a dark
              roast. Match roast and grind precisely to unlock clarity.
            </p>
          </div>
        )}

        <div className="mb-9 grid items-stretch gap-7 lg:grid-cols-[0.92fr_1.08fr]">
          <figure className="soft-card-shadow perf-card flex flex-col overflow-hidden rounded-[22px] border gold-border bg-white">
            <img
              src="/assets/pour-over.jpg"
              alt="Brushed brass gooseneck kettle pouring hot water into a glass V60 pour-over dripper on pale marble in soft morning sunlight"
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full border-b gold-border object-cover"
            />
            <figcaption className="p-5 text-[0.85rem] leading-[1.6] text-ink-secondary">
              <strong className="text-ink">Water Ratio Rule of Thumb:</strong> For pour-over and
              filter coffees, begin with <span className="tabular-nums font-medium">1 : 16</span>{' '}
              (15 g coffee to 240 ml water at 93–94°C). For classic espresso, aim for{' '}
              <span className="tabular-nums font-medium">1 : 2</span> (18 g in, 36 g liquid out in
              27 seconds).
            </figcaption>
          </figure>

          <div className="soft-card-shadow flex flex-col gap-5 rounded-[22px] border gold-border bg-white p-6 sm:p-8">
            <div>
              <span className="eyebrow-rule mb-4 inline-flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-gold-deep">
                Interactive Roast Wheel
              </span>
              <div
                className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                role="tablist"
                aria-label="Select roast level"
              >
                {ROAST_LEVELS.map((r) => {
                  const active = roastId === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setRoastId(r.id)}
                      className={`relative rounded-[10px] border px-2.5 py-3 text-center transition-colors ${
                        active ? 'border-gold' : 'gold-border bg-pearl hover:border-gold'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="roast-tab-indicator"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-[9px] bg-gold-pale shadow-[0_4px_12px_rgba(184,147,74,0.16)]"
                        />
                      )}
                      <span className="relative z-10">
                        <span
                          className="mx-auto mb-2 block h-6 w-6 rounded-full border border-gold/50"
                          style={{ backgroundColor: r.swatch }}
                        />
                        <span className="block text-[0.74rem] font-semibold text-ink">{r.name}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                aria-live="polite"
                className="flex flex-1 flex-col gap-4 rounded-[14px] border gold-border bg-pearl p-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-serif text-[1.8rem] font-medium text-ink">{current.name}</h3>
                  <span className="text-[0.76rem] font-semibold tabular-nums tracking-[0.08em] text-gold-deep">
                    {current.temp}
                  </span>
                </div>
                <p className="text-[0.9rem] leading-[1.68] text-ink-secondary">{current.desc}</p>
                <div className="mt-auto grid gap-3 border-t gold-border pt-4 sm:grid-cols-3">
                  {[
                    ['Acidity', current.acidity],
                    ['Body', current.body],
                    ['Ideal Brew', current.bestFor],
                  ].map(([label, val]) => (
                    <div key={label}>
                      <span className="block text-[0.65rem] uppercase tracking-[0.15em] text-gold-deep">
                        {label}
                      </span>
                      <span className="mt-0.5 block text-[0.85rem] font-medium text-ink">{val}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Grind Size Reference */}
        <div className="soft-card-shadow rounded-[22px] border gold-border bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <ScrollTextReveal
              as="h3"
              text="Grind Size"
              accent="Reference"
              className="font-serif text-[2rem] font-normal text-ink"
            />
            <span className="text-[0.84rem] text-ink-muted">
              Match particle texture to brew time for sweet, balanced extraction
            </span>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            {GRIND_SIZES.map((g, idx) => (
              <motion.article
                key={g.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.36, delay: idx * 0.045, ease: [0.22, 1, 0.36, 1] }}
                className="perf-card flex flex-col items-center gap-2 rounded-[14px] border gold-border bg-pearl px-3 py-5 text-center transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-gold"
              >
                <div className="grid h-[68px] w-[68px] place-items-center rounded-full border gold-border-strong bg-white">
                  <GrindScatter count={g.count} radius={g.dotRadius} />
                </div>
                <h4 className="font-serif text-[1.15rem] font-semibold text-ink">{g.name}</h4>
                <span className="text-[0.72rem] font-medium text-gold-deep">{g.feel}</span>
                <p className="text-[0.73rem] leading-[1.42] text-ink-muted">{g.methods}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});
