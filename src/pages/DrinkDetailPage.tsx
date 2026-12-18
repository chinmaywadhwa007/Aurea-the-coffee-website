import { useMemo, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, Bookmark, ChevronRight, Download, Share2 } from 'lucide-react';
import { motion } from 'motion/react';
import { BrewTimer } from '../components/BrewTimer';
import { CupIllustration } from '../components/CupIllustration';
import { FlavorRadar } from '../components/FlavorRadar';
import type { AppOutletContext } from '../components/Layout';
import { LuxurySelect } from '../components/LuxurySelect';
import { COFFEE_DRINKS } from '../data/coffeeData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { downloadRecipeCard } from '../utils/exportRecipeCard';
import { mapDrinkToLabState } from '../utils/pairingEngine';

const DRINK_PHOTOS: Record<string, { src: string; alt: string }> = {
  espresso: { src: '/assets/crema-macro.jpg', alt: 'Overhead macro of golden espresso crema in porcelain' },
  ristretto: { src: '/assets/hero-espresso.jpg', alt: 'White gold-rimmed espresso cup on marble' },
  turkish: { src: '/assets/turkish-ibrik.jpg', alt: 'Hammered brass Turkish coffee cezve and porcelain demitasse' },
  affogato: { src: '/assets/affogato-pour.jpg', alt: 'Hot espresso poured over vanilla bean gelato' },
  'espresso-tonic': { src: '/assets/espresso-tonic.jpg', alt: 'Sparkling espresso tonic with blood orange and rosemary' },
  v60: { src: '/assets/pour-over.jpg', alt: 'Brushed brass gooseneck kettle pouring over V60 dripper' },
};

const TIMER_METHOD_MAP: Record<string, string> = {
  v60: 'v60',
  chemex: 'chemex',
  'french-press': 'french-press',
  aeropress: 'aeropress',
  espresso: 'espresso',
  doppio: 'espresso',
  ristretto: 'espresso',
  lungo: 'espresso',
  cortado: 'espresso',
  cappuccino: 'espresso',
  'flat-white': 'espresso',
  latte: 'espresso',
  macchiato: 'espresso',
  mocha: 'espresso',
};

export function DrinkDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isSaved, onToggleSave, setLab, notify } = useOutletContext<AppOutletContext>();

  const drink = COFFEE_DRINKS.find((d) => d.id === id);
  useDocumentTitle(drink ? drink.name : 'Drink Not Found');

  const defaultCompare = COFFEE_DRINKS.find((d) => d.id !== id && d.category !== drink?.category) ?? COFFEE_DRINKS[0];
  const [compareId, setCompareId] = useState<string>(defaultCompare.id);
  const compareOptions = useMemo(
    () =>
      COFFEE_DRINKS.filter((d) => d.id !== drink?.id).map((d) => ({
        value: d.id,
        label: d.name,
        meta: `${d.category} · ${d.volume} ml`,
        swatch: d.layers[0]?.color,
      })),
    [drink?.id]
  );
  const [exporting, setExporting] = useState(false);

  if (!drink) {
    return (
      <section className="py-24 text-center">
        <div className="mx-auto w-[min(100%-32px,620px)] rounded-[22px] border gold-border bg-white p-12 shadow-[0_12px_36px_rgba(30,27,24,0.05)]">
          <span className="eyebrow-rule mb-3 inline-flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
            Coffee Not Found
          </span>
          <h1 className="mb-3 font-serif text-[2.4rem] text-ink">That pour isn’t in our atlas</h1>
          <p className="mb-6 text-[0.92rem] text-ink-muted">
            The coffee entry you requested doesn’t exist or may have been renamed. Browse all{' '}
            {COFFEE_DRINKS.length} coffees in the Atlas.
          </p>
          <Link
            to="/atlas"
            className="gold-gradient gold-shadow inline-flex items-center gap-2 rounded-full px-6 py-3 text-[0.8rem] font-medium uppercase tracking-[0.08em] text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Coffee Atlas
          </Link>
        </div>
      </section>
    );
  }

  const saved = isSaved(drink.id);
  const related = COFFEE_DRINKS.filter((d) => d.category === drink.category && d.id !== drink.id).slice(0, 3);
  const photo = DRINK_PHOTOS[drink.id];
  const compareDrink = COFFEE_DRINKS.find((d) => d.id === compareId) ?? defaultCompare;
  const axes = ['Strength', 'Sweetness', 'Acidity', 'Creaminess'] as const;

  const handleOpenInLab = () => {
    setLab(mapDrinkToLabState(drink));
    notify(`Loaded ${drink.name} into the Pairing Lab`);
    navigate('/pairings#labSection');
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/atlas/${drink.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify(`Copied link to ${drink.name}`);
    } catch {
      notify('Copy link unavailable in this browser');
    }
  };

  const handleDownloadCard = async () => {
    setExporting(true);
    try {
      await downloadRecipeCard({
        eyebrow: `${drink.category} · ${drink.origin}`,
        title: drink.name,
        subtitle: drink.summary,
        volumeLabel: `${drink.volume} ml · ${drink.temp} · ${drink.grind}`,
        layers: drink.layers,
        specs: [
          ['Recommended Bean', `${drink.bean} (${drink.roast})`],
          ['Single-Origin Pick', drink.originPick],
          ['Brew Time', drink.time],
          ['Ideal Hour', drink.bestTime],
        ],
        notes: drink.combinations,
        filename: `aurea-${drink.id}-card`,
      });
      notify(`Downloaded ${drink.name} recipe card (PNG)`);
    } catch {
      notify('Could not export recipe card in this browser');
    } finally {
      setExporting(false);
    }
  };

  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1.5 text-[0.78rem] text-ink-muted">
          <Link to="/" className="hover:text-gold-deep">Home</Link>
          <ChevronRight className="h-3.5 w-3.5 text-gold" />
          <Link to="/atlas" className="hover:text-gold-deep">Coffee Atlas</Link>
          <ChevronRight className="h-3.5 w-3.5 text-gold" />
          <Link to={`/atlas?category=${encodeURIComponent(drink.category)}`} className="hover:text-gold-deep">
            {drink.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-gold" />
          <span className="font-medium text-gold-deep">{drink.name}</span>
        </nav>

        {/* Main Specification Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="soft-card-shadow corner-frame grid overflow-hidden rounded-[22px] border gold-border-strong bg-white lg:grid-cols-[0.82fr_1.18fr]"
        >
          <div className="cup-stage flex flex-col items-center justify-center gap-7 border-b gold-border p-8 sm:p-10 lg:border-b-0 lg:border-r">
            {photo ? (
              <div className="w-full max-w-[340px] overflow-hidden rounded-[16px] border gold-border shadow-[0_12px_28px_rgba(30,27,24,0.08)]">
                <img src={photo.src} alt={photo.alt} className="aspect-[4/3] w-full object-cover" />
              </div>
            ) : (
              <CupIllustration
                layers={drink.layers}
                cupShape={drink.cupShape}
                garnish={drink.garnish}
                size="large"
                label={`${drink.name} cup architecture illustration`}
              />
            )}

            <div className="flex w-full max-w-[340px] flex-col gap-2.5">
              <div className="mb-1 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                Cup Architecture ({drink.volume} ml)
              </div>
              {drink.layers.map((layer, idx) => (
                <div
                  key={`${layer.label ?? idx}`}
                  className="flex items-center gap-2.5 rounded-[10px] border gold-border bg-white px-3.5 py-2.5 text-[0.82rem]"
                >
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-[3px] border border-ink/15"
                    style={{ backgroundColor: layer.color }}
                  />
                  <span className="text-ink">{layer.label}</span>
                  <span className="ml-auto font-semibold tabular-nums text-gold-deep">
                    {layer.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-6 p-7 sm:p-10">
            <div>
              <span className="eyebrow-rule mb-3 inline-flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
                {drink.category} · {drink.origin}
              </span>
              <h1 className="font-serif text-[clamp(2.5rem,4.5vw,3.6rem)] font-normal leading-[1.06] text-ink">
                {drink.name}
              </h1>
              <p className="mt-3 max-w-[600px] text-[0.98rem] leading-[1.7] text-ink-secondary">
                {drink.summary}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ['Recommended Bean', `${drink.bean} (${drink.roast})`],
                ['Single-Origin Pick', drink.originPick],
                ['Grind · Brew Temp', `${drink.grind} · ${drink.temp}`],
                ['Brew Time · Ideal Hour', `${drink.time} · ${drink.bestTime}`],
              ].map(([k, v]) => (
                <div key={k} className="rounded-[10px] border gold-border bg-pearl px-4 py-3">
                  <span className="block text-[0.65rem] uppercase tracking-[0.14em] text-ink-muted">
                    {k}
                  </span>
                  <span className="mt-0.5 block text-[0.88rem] font-medium text-ink">{v}</span>
                </div>
              ))}
            </div>

            <div>
              <h2 className="mb-3 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                Best Combinations to Drink
              </h2>
              <ul className="grid gap-2.5">
                {drink.combinations.map((combo) => (
                  <li
                    key={combo}
                    className="border-l-2 border-gold bg-pearl px-4 py-2.5 text-[0.88rem] leading-[1.55] text-ink-secondary"
                  >
                    {combo}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2 sm:flex sm:flex-wrap">
              <button
                type="button"
                onClick={() => onToggleSave(drink.id)}
                className="gold-gradient gold-shadow col-span-2 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[0.76rem] font-medium uppercase tracking-[0.07em] text-white sm:col-span-1"
              >
                <Bookmark className="h-3.5 w-3.5" fill={saved ? 'currentColor' : 'none'} />
                {saved ? 'Saved in List' : 'Save Drink'}
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={handleDownloadCard}
                className="inline-flex items-center justify-center gap-2 rounded-full border gold-border-strong bg-white px-4 py-3 text-[0.74rem] font-medium uppercase tracking-[0.07em] text-ink hover:border-gold hover:text-gold-deep disabled:opacity-60 sm:px-5 sm:text-[0.76rem]"
              >
                <Download className="h-3.5 w-3.5 text-gold-deep" />
                {exporting ? 'Rendering...' : 'Card PNG'}
              </button>
              <button
                type="button"
                onClick={handleOpenInLab}
                className="inline-flex items-center justify-center gap-2 rounded-full border gold-border-strong bg-white px-4 py-3 text-[0.74rem] font-medium uppercase tracking-[0.07em] text-ink hover:border-gold hover:text-gold-deep sm:px-5 sm:text-[0.76rem]"
              >
                Pairing Lab <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-2 rounded-full border gold-border bg-pearl px-4 py-3 text-[0.74rem] font-medium uppercase tracking-[0.07em] text-gold-deep hover:border-gold hover:bg-gold-pale hover:text-ink sm:px-5 sm:text-[0.76rem]"
              >
                <Share2 className="h-3.5 w-3.5" /> Share Link
              </button>
              {drink.id === 'espresso-tonic' && (
                <Link
                  to="/pairings#espresso-tonics"
                  className="col-span-2 inline-flex items-center justify-center gap-2 rounded-full border gold-border bg-gold-pale px-5 py-3 text-[0.76rem] font-semibold uppercase tracking-[0.07em] text-gold-deep hover:border-gold hover:text-ink sm:col-span-1"
                >
                  All 18 Tonic Combos <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        </motion.div>

        {/* Radar Tasting Comparator */}
        <div className="soft-card-shadow mt-12 grid items-center gap-8 rounded-[22px] border gold-border bg-white p-6 sm:p-8 lg:grid-cols-[1fr_auto]">
          <div className="flex flex-col gap-5">
            <div>
              <span className="eyebrow-rule mb-1.5 inline-flex items-center gap-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
                Tasting Geometry
              </span>
              <h2 className="font-serif text-[2rem] font-normal text-ink">
                Compare <em className="italic text-gold-deep">{drink.name}</em> With Another Pour
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="compareSelect" className="text-[0.8rem] text-ink-muted">
                Overlay against:
              </label>
              <LuxurySelect
                id="compareSelect"
                ariaLabel="Overlay against another drink"
                variant="pill"
                value={compareDrink.id}
                options={compareOptions}
                onChange={setCompareId}
                className="min-w-[230px]"
                triggerClassName="py-2 text-[0.84rem]"
              />
            </div>

            <div className="grid gap-3">
              {axes.map((axis) => (
                <div key={axis} className="grid grid-cols-[88px_1fr_64px] items-center gap-3 text-[0.78rem]">
                  <span className="text-ink-muted">{axis}</span>
                  <div className="h-[6px] overflow-hidden rounded-full border border-gold/15 bg-champagne">
                    <div
                      className="gold-gradient h-full rounded-full"
                      style={{ width: `${drink.tasting[axis]}%` }}
                    />
                  </div>
                  <span className="text-right font-semibold tabular-nums text-gold-deep">
                    {drink.tasting[axis]} vs {compareDrink.tasting[axis]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center">
            <FlavorRadar
              axes={[...axes]}
              primary={{
                label: drink.name,
                values: axes.map((a) => drink.tasting[a]),
                stroke: '#B8934A',
                fill: 'rgba(184, 147, 74, 0.24)',
              }}
              secondary={{
                label: compareDrink.name,
                values: axes.map((a) => compareDrink.tasting[a]),
                stroke: '#7A543E',
                fill: 'rgba(122, 84, 62, 0.14)',
                dashed: true,
              }}
            />
          </div>
        </div>

        {/* Guided Watch-Bezel Brew Timer */}
        <div className="mt-12">
          <BrewTimer defaultMethodId={TIMER_METHOD_MAP[drink.id] ?? 'v60'} compact />
        </div>

        {/* Related Drinks */}
        {related.length > 0 && (
          <div className="mt-16">
            <div className="mb-6 flex items-baseline justify-between gap-2">
              <h2 className="font-serif text-[2rem] font-normal text-ink">
                More <em className="italic text-gold-deep">{drink.category}</em> Pours
              </h2>
              <Link
                to={`/atlas?category=${encodeURIComponent(drink.category)}`}
                className="text-[0.8rem] font-medium text-gold-deep underline underline-offset-4 hover:text-ink"
              >
                View family
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/atlas/${item.id}`}
                  className="group flex items-center gap-4 rounded-[18px] border gold-border bg-white p-5 transition-all hover:-translate-y-1 hover:border-gold hover:shadow-[0_12px_28px_rgba(30,27,24,0.06)]"
                >
                  <div className="flex h-[84px] w-[86px] shrink-0 items-center justify-center overflow-hidden">
                    <div className="origin-center scale-[0.58]">
                      <CupIllustration
                        layers={item.layers}
                        cupShape={item.cupShape}
                        garnish={item.garnish}
                        label={`${item.name} preview`}
                      />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[0.65rem] uppercase tracking-[0.14em] text-gold-deep">
                      {item.bean} · {item.volume} ml
                    </span>
                    <div className="truncate font-serif text-[1.45rem] font-medium text-ink group-hover:text-gold-deep">
                      {item.name}
                    </div>
                    <span className="mt-1 inline-flex items-center gap-1 text-[0.72rem] text-ink-muted">
                      Open recipe <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
