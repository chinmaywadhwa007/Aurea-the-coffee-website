import { memo, useCallback, useMemo } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router';
import { ArrowRight, Bookmark, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ChapterBridge } from '../components/ChapterBridge';
import { CupIllustration } from '../components/CupIllustration';
import type { AppOutletContext } from '../components/Layout';
import { LuxurySelect, type LuxurySelectOption } from '../components/LuxurySelect';
import { PageHeader } from '../components/PageHeader';
import { ScrollTextReveal } from '../components/ScrollTextReveal';
import { BEAN_SPECIES, CATEGORIES, COFFEE_DRINKS } from '../data/coffeeData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { BeanId, CoffeeDrink, FilterCategory } from '../types/coffee';

const VALID_BEANS = new Set<string>(['arabica', 'robusta', 'liberica', 'excelsa']);

const ATLAS_BEAN_OPTIONS: readonly LuxurySelectOption[] = [
  {
    value: 'all',
    label: 'All Bean Species',
    meta: 'Show every origin & blend',
    swatch: 'linear-gradient(135deg, #B8934A 0%, #3E2517 100%)',
  },
  ...BEAN_SPECIES.map((b) => ({
    value: b.id,
    label: `Best with ${b.name}`,
    meta: `${b.share} · ${b.notes[0]}`,
    swatch: b.swatch,
  })),
];
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface AtlasDrinkCardProps {
  drink: CoffeeDrink;
  index: number;
  saved: boolean;
  onToggleSave: (id: string) => void;
}

const AtlasDrinkCard = memo(function AtlasDrinkCard({
  drink,
  index,
  saved,
  onToggleSave,
}: AtlasDrinkCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.38, delay: (index % 3) * 0.045, ease: EASE_OUT }}
      className="perf-card group flex flex-col overflow-hidden rounded-[22px] border gold-border bg-white transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1.5 hover:border-gold hover:shadow-[0_18px_46px_rgba(0,0,0,0.1)]"
    >
      <div className="cup-stage relative grid h-[186px] place-items-center border-b gold-border">
        <span className="absolute left-3.5 top-3.5 rounded-full border gold-border bg-white/92 px-2.5 py-1 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-gold-deep">
          {drink.category}
        </span>

        <motion.button
          type="button"
          whileTap={{ scale: 0.84 }}
          animate={saved ? { scale: [1, 1.18, 1] } : { scale: 1 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          aria-label={`${saved ? 'Remove' : 'Save'} ${drink.name} in tasting list`}
          aria-pressed={saved}
          onClick={() => onToggleSave(drink.id)}
          className={`absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full border transition-colors duration-200 ${
            saved
              ? 'border-gold bg-gold text-white shadow-[0_4px_14px_rgba(184,147,74,0.38)]'
              : 'gold-border bg-white/92 text-ink-muted hover:border-gold hover:text-gold-deep'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" fill={saved ? 'currentColor' : 'none'} strokeWidth={1.8} />
        </motion.button>

        <Link
          to={`/atlas/${drink.id}`}
          className="grid h-full w-full place-items-center transition-transform duration-500 ease-out group-hover:-translate-y-1.5"
          aria-label={`View ${drink.name} recipe`}
        >
          <CupIllustration
            layers={drink.layers}
            cupShape={drink.cupShape}
            garnish={drink.garnish}
            label={`${drink.name} cup ratio illustration`}
          />
        </Link>

        <span className="absolute bottom-3 right-3.5 text-[0.7rem] font-medium tabular-nums text-ink-muted">
          {drink.volume} ml
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <span className="mb-1 text-[0.68rem] uppercase tracking-[0.16em] text-gold-deep">
          {drink.origin}
        </span>
        <Link
          to={`/atlas/${drink.id}`}
          className="font-serif text-[1.6rem] font-medium leading-tight text-ink transition-colors hover:text-gold-deep"
        >
          {drink.name}
        </Link>
        <p className="mb-4 mt-2 text-[0.85rem] leading-[1.6] text-ink-muted">
          {drink.summary}
        </p>

        <div className="mb-4 flex items-center justify-between gap-2 border-y gold-border py-2.5 text-[0.75rem] text-ink-secondary">
          <span>
            {drink.bean} · {drink.roast}
          </span>
          <span
            className="inline-flex items-center gap-1"
            title={`Intensity ${drink.intensity} of 5`}
            aria-label={`Intensity ${drink.intensity} out of 5`}
          >
            {Array.from({ length: 5 }, (_, i) => (
              <span
                key={i}
                className={`h-1.5 w-1.5 rounded-full border border-gold ${
                  i < drink.intensity ? 'bg-gold' : 'bg-transparent'
                }`}
              />
            ))}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2">
          <Link
            to={`/atlas/${drink.id}`}
            className="inline-flex items-center gap-1.5 text-[0.74rem] font-semibold uppercase tracking-[0.12em] text-gold-deep transition-colors hover:text-ink"
          >
            Recipe &amp; Pairings{' '}
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
          <span className="rounded-full border gold-border bg-pearl px-2.5 py-0.5 text-[0.71rem] text-ink-secondary">
            {drink.temp}
          </span>
        </div>
      </div>
    </motion.article>
  );
});

const CHAPTER_PREV = {
  to: '/beans',
  label: 'Previous Chapter',
  title: '01 · Bean Species & Map',
} as const;

const CHAPTER_NEXT = {
  to: '/pairings',
  label: 'Next Chapter',
  title: '03 · Combinations & Pairing Lab',
} as const;

export function AtlasPage() {
  useDocumentTitle('Coffee Atlas');
  const [searchParams, setSearchParams] = useSearchParams();
  const { isSaved, onToggleSave } = useOutletContext<AppOutletContext>();

  const rawCategory = searchParams.get('category') ?? 'All';
  const category: FilterCategory = (CATEGORIES as readonly string[]).includes(rawCategory)
    ? (rawCategory as FilterCategory)
    : 'All';

  const rawBean = searchParams.get('bean') ?? 'all';
  const bean: 'all' | BeanId = VALID_BEANS.has(rawBean) ? (rawBean as BeanId) : 'all';

  const search = searchParams.get('q') ?? '';

  const updateParams = useCallback(
    (updates: { category?: FilterCategory; bean?: 'all' | BeanId; q?: string }) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (updates.category !== undefined) {
            if (updates.category === 'All') next.delete('category');
            else next.set('category', updates.category);
          }
          if (updates.bean !== undefined) {
            if (updates.bean === 'all') next.delete('bean');
            else next.set('bean', updates.bean);
          }
          if (updates.q !== undefined) {
            if (!updates.q) next.delete('q');
            else next.set('q', updates.q);
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const resetAll = useCallback(() => setSearchParams({}, { replace: true }), [setSearchParams]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COFFEE_DRINKS.filter((drink) => {
      if (category !== 'All' && drink.category !== category) return false;
      if (bean !== 'all' && !drink.compatibleBeans.includes(bean)) return false;
      if (q) {
        const hay = [
          drink.name,
          drink.origin,
          drink.category,
          drink.bean,
          drink.roast,
          drink.summary,
          drink.originPick,
          ...drink.combinations,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, bean, search]);

  const allCategories: FilterCategory[] = ['All', ...CATEGORIES];

  return (
    <>
      <PageHeader
        sectionNum="02 — The Complete Menu"
        title="Atlas of"
        accent="Coffee Types"
        description="Search and filter twenty-one classic and modern pours by family, bean species, or flavor note. Select any card to open its full recipe page."
        breadcrumb="Coffee Atlas"
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
          {/* Filter & Search Bar */}
          <div className="soft-card-shadow mb-9 flex flex-col gap-4 rounded-[22px] border gold-border bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="mobile-pill-rail w-full gap-2 sm:w-auto" role="tablist" aria-label="Filter coffees by category">
                {allCategories.map((cat) => {
                  const count =
                    cat === 'All'
                      ? COFFEE_DRINKS.length
                      : COFFEE_DRINKS.filter((d) => d.category === cat).length;
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => updateParams({ category: cat })}
                      className={`relative shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[0.76rem] font-medium tracking-[0.03em] transition-colors duration-200 sm:text-[0.78rem] ${
                        active
                          ? 'text-white'
                          : 'border gold-border bg-pearl text-ink-secondary hover:border-gold hover:text-gold-deep'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="atlas-cat-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="gold-gradient absolute inset-0 rounded-full shadow-[0_6px_18px_rgba(184,147,74,0.28)]"
                        />
                      )}
                      <span className="relative z-10">
                        {cat} <span className="opacity-75">({count})</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
                <div className="relative min-w-0 flex-1 sm:min-w-[240px]">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-deep" />
                  <label htmlFor="atlasSearch" className="sr-only">
                    Search coffee types
                  </label>
                  <input
                    id="atlasSearch"
                    type="search"
                    value={search}
                    onChange={(e) => updateParams({ q: e.target.value })}
                    placeholder="Search drink, cardamom, ice, oat..."
                    className="w-full rounded-full border gold-border-strong bg-pearl py-2.5 pl-10 pr-4 text-[0.84rem] text-ink transition-colors focus:border-gold focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/15"
                  />
                </div>

                <label htmlFor="beanFilter" className="sr-only">
                  Filter by bean species
                </label>
                <LuxurySelect
                  id="beanFilter"
                  ariaLabel="Filter by bean species"
                  variant="pill"
                  value={bean}
                  options={ATLAS_BEAN_OPTIONS}
                  onChange={(val) => updateParams({ bean: val as 'all' | BeanId })}
                  className="min-w-[200px]"
                  triggerClassName="text-[0.82rem]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t gold-border pt-3 text-[0.82rem] text-ink-muted">
              <span>
                Showing <strong className="font-semibold text-ink">{filtered.length}</strong> of{' '}
                {COFFEE_DRINKS.length} coffee types
              </span>
              <button
                type="button"
                onClick={resetAll}
                className="font-medium text-gold-deep underline underline-offset-4 hover:text-ink"
              >
                Reset filters
              </button>
            </div>
          </div>

          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <ScrollTextReveal
              as="h2"
              text="Precision Pours &"
              accent="Porcelain Cup Ratios"
              className="font-serif text-[1.95rem] font-normal text-ink"
            />
            <span className="text-[0.82rem] text-ink-muted">
              Hover any glass to awaken steam &amp; fizz · click for full brewing method
            </span>
          </div>

          <AnimatePresence mode="wait">
            {filtered.length === 0 ? (
              <motion.div
                key="atlas-empty"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="rounded-[22px] border border-dashed gold-border-strong bg-white px-6 py-16 text-center"
              >
                <h2 className="mb-2 font-serif text-[1.75rem] text-ink">No matching pours found</h2>
                <p className="mb-5 text-[0.9rem] text-ink-muted">
                  Try clearing your search term or selecting a wider bean species.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="rounded-full border gold-border-strong bg-white px-5 py-2.5 text-[0.76rem] font-medium uppercase tracking-[0.08em] text-ink hover:border-gold hover:text-gold-deep"
                >
                  Show all {COFFEE_DRINKS.length} coffees
                </button>
              </motion.div>
            ) : (
              <motion.div
                key={`${category}-${bean}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                {filtered.map((drink, idx) => (
                  <AtlasDrinkCard
                    key={drink.id}
                    drink={drink}
                    index={idx}
                    saved={isSaved(drink.id)}
                    onToggleSave={onToggleSave}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <ChapterBridge prev={CHAPTER_PREV} next={CHAPTER_NEXT} />
    </>
  );
}
