import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router';
import { BeansSection } from '../components/BeansSection';
import { ChapterBridge } from '../components/ChapterBridge';
import { CoffeeBeltMap } from '../components/CoffeeBeltMap';
import { FlavorRadar } from '../components/FlavorRadar';
import type { AppOutletContext } from '../components/Layout';
import { LuxurySelect, type LuxurySelectOption } from '../components/LuxurySelect';
import { PageHeader } from '../components/PageHeader';
import { ScrollTextReveal } from '../components/ScrollTextReveal';
import { BEAN_SPECIES } from '../data/coffeeData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { BeanId } from '../types/coffee';

const BEAN_SELECT_OPTIONS: readonly LuxurySelectOption[] = BEAN_SPECIES.map((b) => ({
  value: b.id,
  label: b.name,
  meta: `${b.share} · ${b.caffeineLabel}`,
  swatch: b.swatch,
}));

export function BeansPage() {
  useDocumentTitle('Bean Species & Map');
  const navigate = useNavigate();
  const { notify } = useOutletContext<AppOutletContext>();

  const [beanA, setBeanA] = useState<BeanId>('arabica');
  const [beanB, setBeanB] = useState<BeanId>('robusta');

  const speciesA = BEAN_SPECIES.find((b) => b.id === beanA) ?? BEAN_SPECIES[0];
  const speciesB = BEAN_SPECIES.find((b) => b.id === beanB) ?? BEAN_SPECIES[1];
  const axes = ['Sweetness', 'Acidity', 'Body', 'Caffeine'] as const;

  const handleSelectBean = (beanId: BeanId) => {
    notify(`Showing ${beanId.charAt(0).toUpperCase() + beanId.slice(1)} coffees in the Atlas`);
    navigate(`/atlas?bean=${beanId}`);
  };

  return (
    <>
      <PageHeader
        sectionNum="01 — The Botanical Foundation"
        title="The Four Coffee"
        accent="Bean Species"
        description="Explore Arabica, Robusta, Liberica, and Excelsa with an interactive Coffee Belt world map and side-by-side radar comparator."
        breadcrumb="Bean Species"
      />

      <BeansSection onSelectBean={handleSelectBean} hideHeader />

      {/* Interactive Coffee Belt World Map */}
      <section className="pb-16">
        <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
          <CoffeeBeltMap />
        </div>
      </section>

      {/* Side-by-Side Bean Species Radar Comparator */}
      <section className="pb-20">
        <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
          <div className="soft-card-shadow corner-frame rounded-[22px] border gold-border bg-white p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b gold-border pb-4">
              <div>
                <span className="eyebrow-rule mb-1.5 inline-flex items-center gap-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
                  Flavor Radar Comparator
                </span>
                <ScrollTextReveal
                  as="h2"
                  text="Compare Any Two"
                  accent="Species"
                  className="font-serif text-[1.9rem] font-medium text-ink"
                />
              </div>
              <span className="text-[0.82rem] text-ink-muted">
                See sweetness, acidity, body &amp; caffeine at a glance
              </span>
            </div>

            <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto_1fr]">
              <div className="flex flex-col gap-4 rounded-[16px] border gold-border bg-pearl p-5">
                <label htmlFor="beansCompareA" className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                  Species A (Solid Gold)
                </label>
                <LuxurySelect
                  id="beansCompareA"
                  ariaLabel="Select Species A"
                  variant="pill"
                  value={beanA}
                  options={BEAN_SELECT_OPTIONS}
                  onChange={(val) => setBeanA(val as BeanId)}
                  triggerClassName="bg-white"
                />
                <p className="text-[0.84rem] leading-[1.6] text-ink-secondary">{speciesA.description}</p>
                <div className="text-[0.76rem] text-ink-muted">
                  <strong className="text-ink">Best For:</strong> {speciesA.bestFor}
                </div>
              </div>

              <div className="flex justify-center">
                <FlavorRadar
                  axes={[...axes]}
                  primary={{
                    label: speciesA.name,
                    values: axes.map((a) => speciesA.metrics[a]),
                    stroke: '#B8934A',
                    fill: 'rgba(184, 147, 74, 0.24)',
                  }}
                  secondary={{
                    label: speciesB.name,
                    values: axes.map((a) => speciesB.metrics[a]),
                    stroke: '#7A543E',
                    fill: 'rgba(122, 84, 62, 0.16)',
                    dashed: true,
                  }}
                />
              </div>

              <div className="flex flex-col gap-4 rounded-[16px] border gold-border bg-pearl p-5">
                <label htmlFor="beansCompareB" className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                  Species B (Dashed Espresso)
                </label>
                <LuxurySelect
                  id="beansCompareB"
                  ariaLabel="Select Species B"
                  variant="pill"
                  value={beanB}
                  options={BEAN_SELECT_OPTIONS}
                  onChange={(val) => setBeanB(val as BeanId)}
                  triggerClassName="bg-white"
                />
                <p className="text-[0.84rem] leading-[1.6] text-ink-secondary">{speciesB.description}</p>
                <div className="text-[0.76rem] text-ink-muted">
                  <strong className="text-ink">Best For:</strong> {speciesB.bestFor}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ChapterBridge
        prev={{ to: '/', label: 'Return', title: 'Home Overview' }}
        next={{ to: '/atlas', label: 'Next Chapter', title: '02 · Coffee Atlas (21 Pours)' }}
      />
    </>
  );
}
