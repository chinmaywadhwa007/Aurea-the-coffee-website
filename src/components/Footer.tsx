import { memo, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ArrowUp, Check, Compass, Copy, RefreshCw, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BEAN_SPECIES,
  CATEGORIES,
  COFFEE_DRINKS,
  ROAST_LEVELS,
  TOTAL_LAB_COMBINATIONS,
} from '../data/coffeeData';
import { ESPRESSO_TONICS } from '../data/espressoTonics';
import { MILK_PROFILES } from '../data/milkGuide';
import { WORLD_SIGNATURES } from '../data/worldSignatures';
import { emitToast } from '../utils/toastBus';
import { BrandLogo } from './BrandLogo';
import { FooterCoffeeEmblem } from './FooterCoffeeEmblem';
import { ScrollTextReveal } from './ScrollTextReveal';

const RITUAL_NOTES = [
  {
    tag: 'Extraction',
    tip: '93°C soft filtered water unlocks jasmine and stone fruit in washed Ethiopian Arabica without scorching delicate sugars.',
  },
  {
    tag: 'Espresso Tonic',
    tip: 'Always pour chilled espresso slowly over the back of a cold spoon onto ice-packed tonic so crisp amber layers float cleanly.',
  },
  {
    tag: 'Milk Chemistry',
    tip: 'Stop steaming whole milk at 60–62°C and plant milks near 58°C—lactose sweetness peaks before protein denatures.',
  },
  {
    tag: 'Bloom Ritual',
    tip: 'Wet freshly ground V60 coffee with 2× its weight in water for 40 seconds so trapped CO₂ releases before the heart pour.',
  },
  {
    tag: 'Quiet Balance',
    tip: 'A microscopic pinch of flaky sea salt softens bold Robusta bitterness and pulls toasted cacao notes to the foreground.',
  },
] as const;

const PALETTE_SWATCHES = [
  { name: 'Alabaster', hex: '#FAF9F6', swatchClass: 'bg-[#FAF9F6]' },
  { name: 'Porcelain', hex: '#FFFFFF', swatchClass: 'bg-[#FFFFFF]' },
  { name: 'Brushed Gold', hex: '#B8934A', swatchClass: 'bg-[#B8934A]' },
  { name: 'Espresso Ink', hex: '#1E1B18', swatchClass: 'bg-[#1E1B18]' },
] as const;

const FEATURED_ORIGINS = ['Ethiopia', 'Colombia', 'Vietnam', 'Kenya', 'Guatemala'] as const;

const CHAPTER_LINKS = [
  { to: '/', label: 'Home Overview' },
  { to: '/beans', label: '01 · Bean Species & Belt Map' },
  { to: '/atlas', label: `02 · Coffee Atlas (${COFFEE_DRINKS.length} Pours)` },
  { to: '/pairings', label: '03 · Drink Pairing Lab' },
  { to: '/guide', label: '04 · Brew Guide & Calculators' },
  { to: '/discover', label: '05 · Coffee Concierge Quiz' },
  { to: '/journal', label: '06 · My Brew Journal' },
] as const;

const DECK_LINKS = [
  { to: '/guide#pour-studio', label: 'Hold-to-Pour Extraction Studio' },
  { to: '/pairings#milk-lab', label: `Milk & Plant-Milk Lab (${MILK_PROFILES.length})` },
  { to: '/pairings#espresso-tonics', label: `${ESPRESSO_TONICS.length} Espresso Tonic Combos` },
  { to: '/pairings#world-signatures', label: `${WORLD_SIGNATURES.length} World Heritage Coffees` },
  { to: '/guide#brew-timer', label: 'Watch-Bezel Brew Timer' },
  { to: '/guide#caffeine-calc', label: 'Caffeine & Sleep Cutoff' },
  { to: '/guide#troubleshooter', label: 'Taste Troubleshooter' },
] as const;

const ATLAS_COUNTS = [
  { value: String(BEAN_SPECIES.length), label: 'Species' },
  { value: String(COFFEE_DRINKS.length), label: 'Pours' },
  { value: TOTAL_LAB_COMBINATIONS.toLocaleString(), label: 'Lab Combos' },
  { value: String(MILK_PROFILES.length), label: 'Milks' },
  { value: String(ESPRESSO_TONICS.length), label: 'Tonics' },
  { value: String(WORLD_SIGNATURES.length), label: 'Heritage' },
] as const;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const Footer = memo(function Footer() {
  const [noteIdx, setNoteIdx] = useState(0);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const activeNote = RITUAL_NOTES[noteIdx];

  const handleCopyHex = async (name: string, hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      emitToast(`Copied ${hex} (${name})`);
      window.setTimeout(() => setCopiedHex((prev) => (prev === hex ? null : prev)), 1500);
    } catch {
      emitToast(`${name}: ${hex}`);
    }
  };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative overflow-hidden border-t gold-border-strong bg-white pb-10 pt-12 sm:pt-16">
      {/* Subtle architectural top sheen */}
      <div
        aria-hidden="true"
        className="gold-divider-line pointer-events-none absolute inset-x-0 top-0 h-[1.5px] opacity-80"
      />

      <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
        {/* Upper Animated Coffee Ritual Band */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
          className="banner-tint corner-frame soft-card-shadow mb-10 grid items-center gap-5 rounded-[22px] border gold-border-strong p-4.5 sm:mb-12 sm:gap-6 sm:rounded-[24px] sm:p-8 lg:grid-cols-[auto_1fr_320px] lg:gap-8"
        >
          {/* Animated Coffee Medallion */}
          <div className="flex justify-center lg:justify-start">
            <FooterCoffeeEmblem />
          </div>

          {/* Editorial Motto + Live Atlas Telemetry */}
          <div className="text-center lg:text-left">
            <span className="eyebrow-rule mb-2 inline-flex items-center gap-2.5 text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-gold-deep">
              Edition I · Coffee Belt 23.5°N – 23.5°S
            </span>
            <ScrollTextReveal
              as="h2"
              text="Crafted for"
              accent="Slow Mornings & Exact Pours"
              className="font-serif text-[clamp(1.75rem,3vw,2.45rem)] font-normal leading-[1.1] text-ink"
            />
            <div className="mt-4 flex flex-wrap justify-center gap-2 lg:justify-start">
              {ATLAS_COUNTS.map((stat) => (
                <span
                  key={stat.label}
                  className="inline-flex items-baseline gap-1.5 rounded-full border gold-border bg-white/90 px-3 py-1 text-[0.72rem]"
                >
                  <strong className="font-serif text-[0.95rem] font-semibold tabular-nums text-ink">
                    {stat.value}
                  </strong>
                  <span className="text-[0.65rem] uppercase tracking-[0.11em] text-gold-deep">
                    {stat.label}
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* Interactive Barista Ritual Note Card */}
          <div className="flex flex-col gap-3 rounded-[18px] border gold-border bg-white/95 p-4.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                <Sparkles className="h-3 w-3" /> Barista Note · {activeNote.tag}
              </span>
              <button
                type="button"
                onClick={() => setNoteIdx((prev) => (prev + 1) % RITUAL_NOTES.length)}
                aria-label="Show next barista ritual note"
                className="inline-flex items-center gap-1 rounded-full border gold-border bg-pearl px-2.5 py-1 text-[0.65rem] font-medium text-gold-deep transition-colors hover:border-gold hover:bg-gold-pale hover:text-ink active:scale-[0.96]"
              >
                <RefreshCw className="h-2.5 w-2.5" /> Next
              </button>
            </div>

            <div className="min-h-[68px]">
              <AnimatePresence mode="wait">
                <motion.p
                  key={noteIdx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="text-[0.8rem] leading-[1.56] text-ink-secondary"
                >
                  “{activeNote.tip}”
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between border-t border-dashed gold-border pt-2.5">
              <div className="flex items-center gap-1" aria-hidden="true">
                {RITUAL_NOTES.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1 rounded-full transition-all duration-300 ${
                      i === noteIdx ? 'w-4 bg-gold' : 'w-1.5 bg-gold/30'
                    }`}
                  />
                ))}
              </div>
              <Link
                to="/discover"
                className="group inline-flex items-center gap-1 text-[0.69rem] font-semibold uppercase tracking-[0.11em] text-gold-deep transition-colors hover:text-ink"
              >
                <Compass className="h-3 w-3" /> Find My Cup
                <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Rich 5-Column Directory Grid */}
        <div className="grid gap-10 pb-11 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_0.95fr_1.05fr]">
          {/* Col 1: Brand + Pocket Brew Ratios */}
          <div className="flex flex-col gap-4">
            <Link to="/" aria-label="AURÉA Home" className="w-fit">
              <BrandLogo size="md" />
            </Link>
            <p className="max-w-[310px] text-[0.86rem] leading-[1.68] text-ink-muted">
              A quiet alabaster-and-gold field guide celebrating specialty coffee botany,
              porcelain-cup ratios, milk chemistry, and global brewing rituals.
            </p>

            {/* Pocket Barista Ratios Card */}
            <div className="rounded-[14px] border gold-border bg-pearl p-3.5">
              <span className="mb-2 block text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                Pocket Golden Ratios
              </span>
              <div className="grid grid-cols-3 gap-1.5 text-center sm:gap-2">
                {[
                  ['1 : 16', 'Filter · 93°C'],
                  ['1 : 2', 'Espresso · 27s'],
                  ['3 : 1', 'Tonic · 4°C'],
                ].map(([ratio, sub]) => (
                  <div key={ratio} className="rounded-[9px] border gold-border bg-white px-1.5 py-2 sm:px-2">
                    <span className="block font-serif text-[0.98rem] font-semibold leading-none tabular-nums text-ink sm:text-[1.05rem]">
                      {ratio}
                    </span>
                    <span className="mt-1 block text-[0.57rem] text-ink-muted sm:text-[0.6rem]">{sub}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-[0.74rem] text-ink-muted">
              Press{' '}
              <kbd className="rounded border gold-border bg-pearl px-1.5 py-0.5 text-[0.68rem] font-medium text-gold-deep">
                Ctrl+K
              </kbd>{' '}
              anywhere for instant jump search.
            </div>
          </div>

          {/* Col 2: Explore Chapters */}
          <div>
            <h4 className="mb-3.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
              Chapters
            </h4>
            <ul className="grid gap-2 text-[0.84rem] text-ink-secondary">
              {CHAPTER_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 transition-colors hover:text-gold-deep"
                  >
                    <span className="h-1 w-1 rounded-full bg-gold/40 transition-colors group-hover:bg-gold" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Pairing Decks & Brew Tools */}
          <div>
            <h4 className="mb-3.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
              Labs &amp; Tools
            </h4>
            <ul className="grid gap-2 text-[0.84rem] text-ink-secondary">
              {DECK_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-1.5 transition-colors hover:text-gold-deep"
                  >
                    <span className="h-1 w-1 rounded-full bg-gold/40 transition-colors group-hover:bg-gold" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Coffee Families & Featured Origins */}
          <div className="flex flex-col gap-5">
            <div>
              <h4 className="mb-3.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                Coffee Families
              </h4>
              <ul className="grid gap-2 text-[0.84rem] text-ink-secondary">
                {CATEGORIES.map((cat) => {
                  const count = COFFEE_DRINKS.filter((d) => d.category === cat).length;
                  return (
                    <li key={cat}>
                      <Link
                        to={`/atlas?category=${encodeURIComponent(cat)}`}
                        className="group flex items-center justify-between gap-2 transition-colors hover:text-gold-deep"
                      >
                        <span>{cat}</span>
                        <span className="rounded-full border gold-border bg-pearl px-2 py-0.5 text-[0.66rem] tabular-nums text-ink-muted transition-colors group-hover:border-gold group-hover:text-gold-deep">
                          {count}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="border-t gold-border pt-4">
              <span className="mb-2 block text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                Coffee Belt Origins
              </span>
              <div className="flex flex-wrap gap-1.5">
                {FEATURED_ORIGINS.map((origin) => (
                  <Link
                    key={origin}
                    to="/beans"
                    className="rounded-full border gold-border bg-pearl px-2.5 py-0.5 text-[0.7rem] text-ink-secondary transition-colors hover:border-gold hover:bg-gold-pale hover:text-gold-deep"
                  >
                    {origin}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Col 5: Interactive Palette Study & Roast Thermal Scale */}
          <div className="flex flex-col gap-5">
            <div>
              <h4 className="mb-3.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                Palette Study
              </h4>
              <ul className="grid gap-1.5 text-[0.82rem] text-ink-secondary">
                {PALETTE_SWATCHES.map((swatch) => {
                  const isCopied = copiedHex === swatch.hex;
                  return (
                    <li key={swatch.hex}>
                      <button
                        type="button"
                        onClick={() => handleCopyHex(swatch.name, swatch.hex)}
                        title={`Click to copy ${swatch.hex}`}
                        className="group flex w-full items-center justify-between gap-2 rounded-[9px] border border-transparent px-2 py-1 text-left transition-colors hover:border-gold/30 hover:bg-pearl"
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`h-3.5 w-3.5 shrink-0 rounded-full border border-ink/20 ${swatch.swatchClass}`}
                          />
                          <span className="text-ink-secondary group-hover:text-ink">{swatch.name}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-[0.73rem] text-ink-muted group-hover:text-gold-deep">
                          <code>{swatch.hex}</code>
                          {isCopied ? (
                            <Check className="h-3 w-3 text-gold-deep" />
                          ) : (
                            <Copy className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Roast Thermal Spectrum */}
            <Link
              to="/guide#guide"
              className="group rounded-[14px] border gold-border bg-pearl p-3.5 transition-colors hover:border-gold"
            >
              <div className="mb-2 flex items-center justify-between text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                <span>Roast Spectrum</span>
                <span className="tabular-nums text-ink-muted">196° – 245°C</span>
              </div>
              <div className="mb-2 flex items-center gap-1.5">
                {ROAST_LEVELS.map((r) => (
                  <span
                    key={r.id}
                    title={`${r.name} (${r.temp})`}
                    className="h-2.5 flex-1 rounded-full border border-white/40 transition-transform duration-200 group-hover:scale-y-110"
                    style={{ backgroundColor: r.swatch }}
                  />
                ))}
              </div>
              <div className="flex justify-between text-[0.66rem] text-ink-muted">
                <span>Light Floral</span>
                <span className="text-gold-deep group-hover:underline">Explore →</span>
                <span>Dark Velvet</span>
              </div>
            </Link>
          </div>
        </div>

        {/* Ornamental Bean Divider */}
        <div className="flex items-center justify-center gap-4 pb-6" aria-hidden="true">
          <span className="gold-divider-line h-px flex-1" />
          <span className="inline-flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-gold-deep">
            <span className="h-[5px] w-[5px] rotate-45 bg-gold" />
            AURÉA
            <span className="h-[5px] w-[5px] rotate-45 bg-gold" />
          </span>
          <span className="gold-divider-line h-px flex-1" />
        </div>

        {/* Colophon Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-4 text-[0.77rem] text-ink-muted sm:flex-row">
          <span>&copy; 2026 AURÉA Coffee Atlas. Crafted in alabaster &amp; brushed gold.</span>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="hidden text-[0.72rem] uppercase tracking-[0.12em] text-ink-muted md:inline">
              Botany · Cup Ratios · Sensory Pairings
            </span>
            <button
              type="button"
              onClick={handleBackToTop}
              aria-label="Scroll back to top"
              className="group inline-flex items-center gap-1.5 rounded-full border gold-border-strong bg-pearl px-3.5 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-gold-deep transition-[transform,border-color,background-color,color] duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-gold-pale hover:text-ink active:scale-[0.97]"
            >
              Back to Top
              <ArrowUp className="h-3 w-3 transition-transform duration-200 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
});
