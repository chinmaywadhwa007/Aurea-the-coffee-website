import { useMemo } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router';
import { ArrowRight, Bookmark, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ChapterBridge } from '../components/ChapterBridge';
import { CupIllustration } from '../components/CupIllustration';
import type { AppOutletContext } from '../components/Layout';
import { PageHeader } from '../components/PageHeader';
import { CATEGORIES, COFFEE_DRINKS } from '../data/coffeeData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import type { BeanId, FilterCategory } from '../types/coffee';

const VALID_BEANS = new Set<string>(['arabica', 'robusta', 'liberica', 'excelsa']);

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

  const updateParams = (updates: { category?: FilterCategory; bean?: 'all' | BeanId; q?: string }) => {
    const next = new URLSearchParams(searchParams);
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
    setSearchParams(next, { replace: true });
  };

  const resetAll = () => setSearchParams({}, { replace: true });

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
                    className="w-full rounded-full border gold-border-strong bg-pearl py-2.5 pl-10 pr-4 text-[0.84rem] text-ink transition-all focus:border-gold focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold/15"
                  />
                </div>

                <label htmlFor="beanFilter" className="sr-only">
                  Filter by bean species
                </label>
                <select
                  id="beanFilter"
                  value={bean}
                  onChange={(e) => updateParams({ bean: e.target.value as 'all' | BeanId })}
                  className="gold-select cursor-pointer rounded-full border gold-border-strong bg-pearl py-2.5 pl-4 pr-9 text-[0.82rem] text-ink transition-colors hover:border-gold"
                >
                  <option value="all">All Bean Species</option>
                  <option value="arabica">Best with Arabica</option>
                  <option value="robusta">Best with Robusta</option>
                  <option value="liberica">Best with Liberica</option>
                  <option value="excelsa">Best with Excelsa</option>
                </select>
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

          <AnimatePresence mode="wait">
            {filtered.length === 0 ? (
              <motion.div
                key="atlas-empty"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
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
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                {filtered.map((drink) => {
                  const saved = isSaved(drink.id);
                  return (
                    <article
                      key={drink.id}
                      className="group flex flex-col overflow-hidden rounded-[22px] border gold-border bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-gold hover:shadow-[0_18px_46px_rgba(0,0,0,0.1)]"
                    >
                    <div className="cup-stage relative grid h-[186px] place-items-center border-b gold-border">
                      <span className="absolute left-3.5 top-3.5 rounded-full border gold-border bg-white/92 px-2.5 py-1 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-gold-deep">
                        {drink.category}
                      </span>

                      <button
                        type="button"
                        aria-label={`${saved ? 'Remove' : 'Save'} ${drink.name} in tasting list`}
                        aria-pressed={saved}
                        onClick={() => onToggleSave(drink.id)}
                        className={`absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full border transition-all duration-200 ${
                          saved
                            ? 'border-gold bg-gold text-white'
                            : 'gold-border bg-white/92 text-ink-muted hover:scale-105 hover:border-gold hover:text-gold-deep'
                        }`}
                      >
                        <Bookmark className="h-3.5 w-3.5" fill={saved ? 'currentColor' : 'none'} strokeWidth={1.8} />
                      </button>

                      <Link
                        to={`/atlas/${drink.id}`}
                        className="grid h-full w-full place-items-center transition-transform duration-500 ease-out group-hover:-translate-y-1"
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
                          className="inline-flex items-center gap-1.5 text-[0.74rem] font-semibold uppercase tracking-[0.12em] text-gold-deep transition-all hover:gap-2.5"
                        >
                          Recipe &amp; Pairings <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <span className="rounded-full border gold-border bg-pearl px-2.5 py-0.5 text-[0.71rem] text-ink-secondary">
                          {drink.temp}
                        </span>
                      </div>
                    </div>
                    </article>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <ChapterBridge
        prev={{ to: '/beans', label: 'Previous Chapter', title: '01 · Bean Species & Map' }}
        next={{ to: '/pairings', label: 'Next Chapter', title: '03 · Combinations & Pairing Lab' }}
      />
    </>
  );
}
