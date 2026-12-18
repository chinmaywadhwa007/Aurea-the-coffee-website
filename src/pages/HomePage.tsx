import { Link, useOutletContext } from 'react-router';
import { ArrowRight, Bookmark, Compass } from 'lucide-react';
import { motion } from 'motion/react';
import { CupIllustration } from '../components/CupIllustration';
import { Hero } from '../components/Hero';
import type { AppOutletContext } from '../components/Layout';
import { Ticker } from '../components/Ticker';
import { COFFEE_DRINKS, TOTAL_LAB_COMBINATIONS } from '../data/coffeeData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const CHAPTERS = [
  {
    num: '01',
    to: '/beans',
    title: 'Bean Species',
    subtitle: 'Map & Radar Comparator',
    desc: 'Compare sweetness, acidity, body, caffeine, and click eight origins on the interactive Coffee Belt Map.',
    image: '/assets/bean-species.jpg',
    alt: 'Four white porcelain dishes holding roasted coffee bean species',
  },
  {
    num: '02',
    to: '/atlas',
    title: 'Coffee Atlas',
    subtitle: `${COFFEE_DRINKS.length} Classic & Modern Drinks`,
    desc: 'Search and filter every espresso, milk drink, slow pour-over, and chilled signature with exact cup ratios.',
    image: '/assets/crema-macro.jpg',
    alt: 'Overhead macro of golden espresso crema in porcelain cup',
  },
  {
    num: '03',
    to: '/pairings',
    title: 'Pairing Lab',
    subtitle: `${TOTAL_LAB_COMBINATIONS.toLocaleString()} Drink Combinations`,
    desc: 'Mix bases, beans, milks, spices, and ice in real time—plus downloadable PNG letterpress recipe cards.',
    image: '/assets/pairings-flatlay.jpg',
    alt: 'Iced latte paired with butter croissant and spices',
  },
  {
    num: '04',
    to: '/guide',
    title: 'Brew Guide',
    subtitle: 'Timer, Roast Wheel & Grind',
    desc: 'Follow our watch-bezel brew timer with live stage chimes, roast chemistry, and six grind references.',
    image: '/assets/pour-over.jpg',
    alt: 'Brushed brass gooseneck kettle pouring over V60 dripper',
  },
] as const;

const STUDIO_GALLERY = [
  {
    id: 'turkish',
    tag: 'Ottoman Ritual',
    title: 'Turkish Coffee & Cardamom',
    meta: 'Hammered brass cezve · 96°C simmer',
    image: '/assets/turkish-ibrik.jpg',
    alt: 'Hammered brass Turkish coffee cezve beside porcelain cup and pistachio Turkish delight',
  },
  {
    id: 'affogato',
    tag: 'Dessert Finale',
    title: 'Affogato al Caffè',
    meta: 'Vanilla bean gelato · Hot espresso',
    image: '/assets/affogato-pour.jpg',
    alt: 'Steaming espresso poured over vanilla gelato in fluted crystal glass',
  },
  {
    id: 'espresso-tonic',
    tag: 'Golden Hour',
    title: 'Espresso Tonic',
    meta: 'Botanical fizz · Blood orange & rosemary',
    image: '/assets/espresso-tonic.jpg',
    alt: 'Layered iced espresso tonic with blood orange slice and rosemary',
  },
] as const;

const FEATURED_IDS = ['cortado', 'v60', 'mocha'] as const;

export function HomePage() {
  useDocumentTitle('');
  const { isSaved, onToggleSave } = useOutletContext<AppOutletContext>();
  const featured = FEATURED_IDS.map((id) => COFFEE_DRINKS.find((d) => d.id === id)).filter(
    (d): d is NonNullable<typeof d> => Boolean(d)
  );

  return (
    <div>
      <Hero />
      <Ticker />

      {/* Four Dedicated Chapters */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <span className="mb-2 block font-serif text-[1rem] tracking-[0.14em] text-gold-deep">
                Explore The Atlas
              </span>
              <h2 className="font-serif text-[clamp(2.2rem,3.8vw,3.2rem)] font-normal leading-[1.08] text-ink">
                Four Dedicated <em className="italic text-gold-deep">Chapters</em>
              </h2>
            </div>
            <p className="max-w-[420px] text-[0.96rem] leading-[1.68] text-ink-muted">
              Press{' '}
              <kbd className="rounded border gold-border bg-white px-1.5 py-0.5 text-[0.75rem] text-gold-deep">
                Ctrl+K
              </kbd>{' '}
              anytime to jump straight to any bean, drink, origin, or recipe card.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CHAPTERS.map((chapter, idx) => (
              <motion.div
                key={chapter.to}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to={chapter.to}
                  className="group flex h-full flex-col overflow-hidden rounded-[22px] border gold-border bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-gold hover:shadow-[0_16px_40px_rgba(0,0,0,0.14)]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden border-b gold-border bg-champagne">
                    <img
                      src={chapter.image}
                      alt={chapter.alt}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-3.5 top-3.5 rounded-full border gold-border bg-white/95 px-2.5 py-0.5 font-serif text-[0.85rem] font-semibold text-gold-deep">
                      {chapter.num}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="mb-1 text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-gold-deep">
                      {chapter.subtitle}
                    </span>
                    <h3 className="font-serif text-[1.6rem] font-medium leading-tight text-ink group-hover:text-gold-deep">
                      {chapter.title}
                    </h3>
                    <p className="mb-4 mt-2 text-[0.84rem] leading-[1.58] text-ink-muted">
                      {chapter.desc}
                    </p>
                    <span className="mt-auto inline-flex items-center gap-1.5 text-[0.74rem] font-semibold uppercase tracking-[0.12em] text-gold-deep transition-all group-hover:gap-2.5">
                      Open page <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Deep Midnight Obsidian Pull-Quote Anchor Band */}
      <section className="quote-band-surface relative overflow-hidden border-y border-gold/30 py-16 text-[#F6F2EA] sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto flex w-[min(100%-32px,960px)] flex-col items-center gap-6 text-center"
        >
          <span className="inline-flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-[#E8CC8C]">
            <Compass className="h-3.5 w-3.5" /> Personal Coffee Concierge
          </span>
          <blockquote className="font-serif text-[clamp(2rem,4vw,3.1rem)] font-normal italic leading-[1.18] text-[#FAF7F0]">
            “Not sure whether today calls for a sparkling Espresso Tonic or a quiet cardamom Cortado?”
          </blockquote>
          <p className="max-w-[540px] text-[0.94rem] leading-[1.68] text-[#C8CFDC]">
            Answer three calm questions about temperature, flavor texture, and caffeine intensity to
            receive a curated bean, drink recipe, and pairing recommendation.
          </p>
          <Link
            to="/discover"
            className="gold-gradient gold-shadow mt-1 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[0.8rem] font-medium uppercase tracking-[0.08em] text-white transition-transform hover:-translate-y-0.5"
          >
            Take the 3-Question Quiz <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </section>

      {/* Studio Photography Highlights Triptych */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="mb-2 block font-serif text-[1rem] tracking-[0.14em] text-gold-deep">
                Photographic Monographs
              </span>
              <h2 className="font-serif text-[clamp(2.1rem,3.6vw,3rem)] font-normal leading-[1.1] text-ink">
                Iconic <em className="italic text-gold-deep">Rituals</em>
              </h2>
            </div>
            <Link
              to="/pairings"
              className="text-[0.8rem] font-medium text-gold-deep underline underline-offset-4 hover:text-ink"
            >
              Open Pairing Lab →
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {STUDIO_GALLERY.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to={item.id === 'espresso-tonic' ? '/pairings#espresso-tonics' : `/atlas/${item.id}`}
                  className="group block overflow-hidden rounded-[22px] border gold-border bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-gold hover:shadow-[0_16px_40px_rgba(0,0,0,0.14)]"
                >
                  <div className="aspect-[4/3] overflow-hidden border-b gold-border bg-champagne">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 sm:p-6">
                    <span className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                      {item.tag}
                    </span>
                    <h3 className="mt-1 font-serif text-[1.6rem] font-medium text-ink group-hover:text-gold-deep">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[0.82rem] text-ink-muted">{item.meta}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div
        className="mx-auto flex w-[min(100%-48px,1240px)] items-center justify-center gap-4"
        aria-hidden="true"
      >
        <span className="gold-divider-line h-px flex-1" />
        <span className="h-[7px] w-[7px] rotate-45 border border-gold bg-alabaster" />
        <span className="gold-divider-line h-px flex-1" />
      </div>

      {/* Featured Pours Strip */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="mb-2 block font-serif text-[1rem] tracking-[0.14em] text-gold-deep">
                Cup Architecture Studies
              </span>
              <h2 className="font-serif text-[clamp(2.1rem,3.6vw,3rem)] font-normal leading-[1.1] text-ink">
                Daily <em className="italic text-gold-deep">Classics</em>
              </h2>
            </div>
            <Link
              to="/atlas"
              className="inline-flex items-center gap-2 rounded-full border gold-border-strong bg-white px-5 py-2.5 text-[0.76rem] font-medium uppercase tracking-[0.08em] text-ink transition-colors hover:border-gold hover:text-gold-deep"
            >
              View all {COFFEE_DRINKS.length} coffees <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {featured.map((drink, idx) => {
              const saved = isSaved(drink.id);
              return (
                <motion.article
                  key={drink.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                  className="group flex flex-col overflow-hidden rounded-[22px] border gold-border bg-white transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_14px_38px_rgba(0,0,0,0.14)]"
                >
                  <div className="cup-stage relative grid h-[184px] place-items-center border-b gold-border">
                    <span className="absolute left-3.5 top-3.5 rounded-full border gold-border bg-white/95 px-2.5 py-1 text-[0.64rem] font-semibold uppercase tracking-[0.14em] text-gold-deep">
                      {drink.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSave(drink.id)}
                      aria-label={`${saved ? 'Remove' : 'Save'} ${drink.name}`}
                      className={`absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border transition-all ${
                        saved
                          ? 'border-gold bg-gold text-white'
                          : 'gold-border bg-white/95 text-ink-muted hover:border-gold hover:text-gold-deep'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" fill={saved ? 'currentColor' : 'none'} />
                    </button>
                    <Link
                      to={`/atlas/${drink.id}`}
                      className="transition-transform duration-500 group-hover:-translate-y-1"
                    >
                      <CupIllustration
                        layers={drink.layers}
                        cupShape={drink.cupShape}
                        garnish={drink.garnish}
                        label={`${drink.name} illustration`}
                      />
                    </Link>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <span className="text-[0.68rem] uppercase tracking-[0.16em] text-gold-deep">
                      {drink.origin}
                    </span>
                    <Link
                      to={`/atlas/${drink.id}`}
                      className="mt-1 font-serif text-[1.6rem] font-medium text-ink hover:text-gold-deep"
                    >
                      {drink.name}
                    </Link>
                    <p className="mb-4 mt-2 text-[0.85rem] leading-[1.6] text-ink-muted">
                      {drink.summary}
                    </p>
                    <Link
                      to={`/atlas/${drink.id}`}
                      className="mt-auto inline-flex items-center gap-1.5 text-[0.74rem] font-semibold uppercase tracking-[0.12em] text-gold-deep hover:gap-2.5"
                    >
                      Open full recipe <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
