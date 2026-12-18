import { memo } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { BEAN_SPECIES, ORIGINS } from '../data/coffeeData';
import type { BeanId } from '../types/coffee';
import { ScrollTextReveal } from './ScrollTextReveal';

interface BeansSectionProps {
  onSelectBean: (beanId: BeanId) => void;
  hideHeader?: boolean;
}

export const BeansSection = memo(function BeansSection({ onSelectBean, hideHeader = false }: BeansSectionProps) {
  return (
    <section id="beans" className={`relative ${hideHeader ? 'py-12 sm:py-16' : 'py-20 sm:py-24'}`}>
      <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
        {!hideHeader && (
          <div className="mb-12 flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
            <div className="max-w-[620px]">
              <span className="mb-2.5 block font-serif text-[1rem] tracking-[0.14em] text-gold-deep">
                01 — The Botanical Foundation
              </span>
              <h2 className="font-serif text-[clamp(2.25rem,3.9vw,3.3rem)] font-normal leading-[1.08] tracking-[-0.015em] text-ink">
                The Four Coffee <em className="italic text-gold-deep">Bean Species</em>
              </h2>
            </div>
            <p className="max-w-[440px] text-[0.98rem] leading-[1.7] text-ink-muted">
              Every cup begins with genetics and altitude. Compare sweetness, acidity, body, and
              caffeine—then tap any species to filter the drinks that honor it best.
            </p>
          </div>
        )}

        <div className="mb-12 grid items-stretch gap-7 lg:grid-cols-[0.88fr_1.12fr]">
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.6 }}
            className="soft-card-shadow flex flex-col overflow-hidden rounded-[22px] border gold-border bg-white"
          >
            <div className="aspect-[4/3] overflow-hidden border-b gold-border bg-champagne">
              <img
                src="/assets/bean-species.jpg"
                alt="Overhead view of four white gold-rimmed porcelain dishes holding Arabica, Robusta, Liberica, and Excelsa roasted coffee beans"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between gap-5 p-6 sm:p-7">
              <div>
                <ScrollTextReveal
                  as="h3"
                  text="Shape, Shade &"
                  accent="Crema"
                  className="mb-2 font-serif text-[1.6rem] font-medium text-ink"
                />
                <p className="text-[0.9rem] leading-[1.68] text-ink-muted">
                  From elongated medium-toned Arabica to dark glossy Robusta, oversized teardrop
                  Liberica, and bright amber Excelsa—each species holds a completely different aroma
                  signature before hot water ever touches the grind.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-t gold-border pt-4 text-[0.78rem] text-ink-secondary">
                {BEAN_SPECIES.map((b) => (
                  <span key={b.id} className="inline-flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full border gold-border-strong"
                      style={{ backgroundColor: b.swatch }}
                    />
                    {b.name} · {b.notes[0]}
                  </span>
                ))}
              </div>
            </div>
          </motion.article>

          <div className="grid gap-5 sm:grid-cols-2">
            {BEAN_SPECIES.map((bean, idx) => (
              <motion.article
                key={bean.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: idx * 0.055, ease: [0.22, 1, 0.36, 1] }}
                className="perf-card flex flex-col gap-3.5 rounded-[22px] border gold-border bg-white p-6 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-gold hover:shadow-[0_12px_32px_rgba(30,27,24,0.06)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-[1.7rem] font-medium leading-none text-ink">
                      {bean.name}
                    </h3>
                    <p className="mt-1 font-serif text-[0.92rem] italic text-ink-muted">
                      {bean.latin}
                    </p>
                  </div>
                  <span className="whitespace-nowrap rounded-full border gold-border-strong bg-gold-pale px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-gold-deep">
                    {bean.share}
                  </span>
                </div>

                <p className="text-[0.86rem] leading-[1.6] text-ink-secondary">
                  {bean.description}
                </p>

                <div className="grid gap-2">
                  {Object.entries(bean.metrics).map(([label, val], mIdx) => (
                    <div key={label} className="grid grid-cols-[72px_1fr_32px] items-center gap-2.5 text-[0.74rem]">
                      <span className="text-ink-muted">{label}</span>
                      <div className="h-[5px] overflow-hidden rounded-full border border-gold/15 bg-champagne">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: val / 100 }}
                          viewport={{ once: true, amount: 'some' }}
                          transition={{
                            duration: 0.55,
                            delay: idx * 0.04 + mIdx * 0.04,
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

                <div className="mt-auto flex flex-wrap gap-1.5 border-t gold-border pt-3">
                  {bean.notes.map((n) => (
                    <span
                      key={n}
                      className="rounded-full border gold-border bg-pearl px-2.5 py-0.5 text-[0.71rem] text-ink-secondary"
                    >
                      {n}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2 text-[0.74rem] text-ink-muted">
                  <span>{bean.caffeineLabel}</span>
                  <button
                    type="button"
                    onClick={() => onSelectBean(bean.id)}
                    className="inline-flex items-center gap-1 rounded-full border gold-border bg-pearl px-3 py-1.5 text-[0.72rem] font-medium text-gold-deep transition-colors hover:border-gold hover:bg-gold-pale hover:text-ink"
                  >
                    View drinks <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Single-Origin Tasting Index */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.6 }}
          className="soft-card-shadow rounded-[22px] border gold-border bg-white p-6 sm:p-8"
        >
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b gold-border pb-4">
            <ScrollTextReveal
              as="h3"
              text="Notable Single-Origin"
              accent="Profiles"
              className="font-serif text-[1.75rem] font-medium text-ink"
            />
            <span className="text-[0.84rem] text-ink-muted">
              Eight iconic regions shaping the world’s coffee belt
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ORIGINS.map((o) => (
              <article
                key={o.name}
                className="perf-card rounded-[14px] border gold-border bg-pearl p-4 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-gold"
              >
                <span className="text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                  {o.region}
                </span>
                <h4 className="my-1 font-serif text-[1.3rem] font-medium leading-tight text-ink">
                  {o.name}
                </h4>
                <p className="mb-3 text-[0.79rem] leading-[1.5] text-ink-secondary">{o.notes}</p>
                <div className="flex justify-between border-t border-dashed gold-border pt-2 text-[0.7rem] text-ink-muted">
                  <span>{o.bean}</span>
                  <span className="tabular-nums">{o.altitude}</span>
                </div>
              </article>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
});
