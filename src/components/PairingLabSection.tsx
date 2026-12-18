import { useMemo, useState } from 'react';
import { Copy, Download, Shuffle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  LAB_BASES,
  LAB_BEANS,
  LAB_INFUSIONS,
  LAB_LIQUIDS,
  LAB_SERVES,
  PAIRING_MATRIX,
  SIGNATURE_COMBOS,
} from '../data/coffeeData';
import type { LabState, MatrixTab } from '../types/coffee';
import { downloadRecipeCard } from '../utils/exportRecipeCard';
import { evaluateLabCombo } from '../utils/pairingEngine';
import { CupIllustration } from './CupIllustration';

interface PairingLabSectionProps {
  lab: LabState;
  onChangeLab: (next: LabState) => void;
  onNotify: (msg: string) => void;
  hideHeader?: boolean;
}

const MATRIX_TABS: { id: MatrixTab; label: string }[] = [
  { id: 'pastries', label: 'Morning Pastries' },
  { id: 'desserts', label: 'Chocolates & Desserts' },
  { id: 'savory', label: 'Savory Plates' },
  { id: 'spices', label: 'Spices & Aromatics' },
];

export function PairingLabSection({ lab, onChangeLab, onNotify, hideHeader = false }: PairingLabSectionProps) {
  const [matrixTab, setMatrixTab] = useState<MatrixTab>('pastries');
  const result = useMemo(() => evaluateLabCombo(lab), [lab]);

  const handleCopy = async () => {
    const text = [
      `${result.name} (${result.score}% Harmony)`,
      `• ${result.base.ml} ml ${result.base.label}`,
      `• Bean: ${result.bean.label} (${result.bean.notes})`,
      `• Mixer: ${result.liquid.ml ? `${result.liquid.ml} ml ${result.liquid.label}` : 'Black'}`,
      `• Finish: ${result.infusion.label} · ${result.serve.label}`,
      `• Est. Caffeine: ${result.caffeine} mg · ${result.totalMl} ml total`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Recipe copied to clipboard');
    } catch {
      onNotify('Copy unavailable in this browser context');
    }
  };

  const handleSurprise = () => {
    const pick = SIGNATURE_COMBOS[Math.floor(Math.random() * SIGNATURE_COMBOS.length)];
    onChangeLab({ ...pick.labPreset });
    onNotify(`Inspired by ${pick.region}: ${pick.name}`);
  };

  const handleDownloadCard = async () => {
    try {
      await downloadRecipeCard({
        eyebrow: `Custom Combination · ${result.score}% Harmony`,
        title: result.name,
        subtitle: result.verdict,
        volumeLabel: `${result.totalMl} ml · ${result.caffeine} mg Caffeine · ${result.serve.label}`,
        layers: result.layers,
        specs: [
          ['Coffee Base', `${result.base.ml} ml ${result.base.label}`],
          ['Bean Species', `${result.bean.label} (${result.bean.notes})`],
          ['Mixer', result.liquid.ml ? `${result.liquid.ml} ml ${result.liquid.label}` : 'Pure Black'],
          ['Infusion', `${result.infusion.label} · ${result.sweetness}% sweet`],
        ],
        notes: [
          `Intensity ${result.strength}% with ${result.bean.notes}.`,
          `Serve ${result.serve.label.toLowerCase()} in pre-warmed or chilled glass.`,
        ],
        filename: `aurea-${result.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      });
      onNotify(`Downloaded ${result.name} card (PNG)`);
    } catch {
      onNotify('Could not export card in this browser');
    }
  };

  const chipClass = (active: boolean) =>
    `rounded-[8px] border px-3.5 py-2 text-[0.8rem] transition-all duration-200 ${
      active
        ? 'border-gold bg-ink text-alabaster shadow-[0_4px_14px_rgba(30,27,24,0.16)]'
        : 'gold-border bg-pearl text-ink-secondary hover:border-gold hover:text-ink'
    }`;

  return (
    <section
      id="pairings"
      className={`pairings-band-tint ${
        hideHeader ? 'py-12 sm:py-16' : 'border-y gold-border py-20 sm:py-24'
      }`}
    >
      <div className="mx-auto w-[min(100%-32px,1240px)] sm:w-[min(100%-48px,1240px)]">
        {!hideHeader && (
          <div className="mb-12 flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-end">
            <div className="max-w-[620px]">
              <span className="mb-2.5 block font-serif text-[1rem] tracking-[0.14em] text-gold-deep">
                03 — The Art of Harmony
              </span>
              <h2 className="font-serif text-[clamp(2.25rem,3.9vw,3.3rem)] font-normal leading-[1.08] tracking-[-0.015em] text-ink">
                Drink Combinations &amp; <em className="italic text-gold-deep">Pairing Lab</em>
              </h2>
            </div>
            <p className="max-w-[440px] text-[0.98rem] leading-[1.7] text-ink-muted">
              Compose your own signature pour across coffee bases, bean species, milks, spices, and
              ice—or load iconic global combinations in one click.
            </p>
          </div>
        )}

        {/* Editorial Banner */}
        <div className="soft-card-shadow mb-9 grid overflow-hidden rounded-[22px] border gold-border bg-white lg:grid-cols-[1.15fr_0.85fr]">
          <img
            src="/assets/pairings-flatlay.jpg"
            alt="Iced layered espresso latte with golden crema next to a flaky butter croissant, dark chocolate squares, cardamom pods, and cinnamon on pale alabaster stone"
            className="h-full min-h-[260px] w-full object-cover"
          />
          <div className="banner-tint flex flex-col justify-center gap-3 p-8 sm:p-10">
            <span className="eyebrow-rule inline-flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-gold-deep">
              Balance · Contrast · Echo
            </span>
            <h3 className="font-serif text-[2rem] leading-[1.14] text-ink">
              Why Great Coffee Combinations Work
            </h3>
            <p className="text-[0.92rem] leading-[1.68] text-ink-secondary">
              The finest cups follow three quiet principles: <strong>echo</strong> shared notes
              (cacao beans with dark chocolate), <strong>contrast</strong> textures (steaming
              espresso over frozen gelato), or <strong>soften</strong> edges (sweet oat milk &amp; a
              pinch of salt easing bold Robusta bitterness).
            </p>
          </div>
        </div>

        {/* Interactive Lab */}
        <div
          id="labSection"
          className="mb-14 grid gap-7 rounded-[22px] border gold-border-strong bg-white p-5 shadow-[0_10px_32px_rgba(30,27,24,0.055)] sm:p-8 lg:grid-cols-[1.18fr_0.82fr]"
        >
          <div className="flex flex-col gap-5">
            <div>
              <div className="mb-2.5 flex items-baseline justify-between gap-2">
                <span className="text-[0.71rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                  1. Coffee Base
                </span>
                <span className="text-[0.78rem] tabular-nums text-ink-muted">
                  {result.base.ml} ml base
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {LAB_BASES.map((b) => {
                  const active = lab.base === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => onChangeLab({ ...lab, base: b.id })}
                      className={chipClass(active)}
                    >
                      {active && <span className="mr-1.5 text-[0.55rem] text-gold-light">◆</span>}
                      {b.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2.5 flex items-baseline justify-between gap-2">
                <span className="text-[0.71rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                  2. Bean Species
                </span>
                <span className="text-[0.78rem] text-ink-muted">{result.bean.notes}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {LAB_BEANS.map((b) => {
                  const active = lab.bean === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => onChangeLab({ ...lab, bean: b.id })}
                      className={chipClass(active)}
                    >
                      {active && <span className="mr-1.5 text-[0.55rem] text-gold-light">◆</span>}
                      {b.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2.5 flex items-baseline justify-between gap-2">
                <span className="text-[0.71rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                  3. Milk / Liquid / Dessert
                </span>
                <span className="text-[0.78rem] tabular-nums text-ink-muted">
                  {result.liquid.ml ? `${result.liquid.ml} ml` : 'Unadulterated'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {LAB_LIQUIDS.map((l) => {
                  const active = lab.liquid === l.id;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => onChangeLab({ ...lab, liquid: l.id })}
                      className={chipClass(active)}
                    >
                      {active && <span className="mr-1.5 text-[0.55rem] text-gold-light">◆</span>}
                      {l.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2.5 flex items-baseline justify-between gap-2">
                <span className="text-[0.71rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                  4. Spice or Flavor Infusion
                </span>
                <span className="text-[0.78rem] text-ink-muted">{result.infusion.note}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {LAB_INFUSIONS.map((f) => {
                  const active = lab.infusion === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onChangeLab({ ...lab, infusion: f.id })}
                      className={chipClass(active)}
                    >
                      {active && <span className="mr-1.5 text-[0.55rem] text-gold-light">◆</span>}
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="mb-2.5 block text-[0.71rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                5. Serve Style
              </span>
              <div className="flex flex-wrap gap-2">
                {LAB_SERVES.map((s) => {
                  const active = lab.serve === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onChangeLab({ ...lab, serve: s.id })}
                      className={chipClass(active)}
                    >
                      {active && <span className="mr-1.5 text-[0.55rem] text-gold-light">◆</span>}
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Cup Preview */}
          <aside
            aria-live="polite"
            className="cup-stage flex flex-col gap-4 rounded-[16px] border gold-border p-6"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded-full border px-3 py-1 text-[0.71rem] font-semibold uppercase tracking-[0.08em] ${
                  result.warn
                    ? 'border-[#B46A46] bg-[#FFF6F1] text-[#8A4525]'
                    : 'border-gold bg-white text-gold-deep'
                }`}
              >
                {result.score}% Harmony
              </span>
              <span className="rounded-full border gold-border-strong bg-gold-pale px-2.5 py-0.5 text-[0.72rem] font-medium tabular-nums text-gold-deep">
                {result.totalMl} ml
              </span>
            </div>

            <div className="grid h-[196px] place-items-center">
              <CupIllustration
                layers={result.layers}
                cupShape={result.cupShape}
                garnish={result.garnish}
                size="large"
                label={`${result.name} live preview`}
              />
            </div>

            <div className="text-center">
              <h3 className="font-serif text-[1.75rem] font-medium leading-[1.12] text-ink">
                {result.name}
              </h3>
              <p className="mt-1.5 text-[0.84rem] leading-[1.55] text-ink-secondary">
                {result.verdict}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Caffeine', value: `${result.caffeine} mg` },
                { label: 'Sweetness', value: `${result.sweetness}%` },
                { label: 'Intensity', value: `${result.strength}%` },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[8px] border gold-border bg-white/80 px-2 py-2.5 text-center"
                >
                  <span className="block font-serif text-[1.25rem] font-semibold leading-tight tabular-nums text-ink">
                    {stat.value}
                  </span>
                  <span className="text-[0.64rem] uppercase tracking-[0.14em] text-gold-deep">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="rounded-[8px] border gold-border bg-white px-4 py-3 text-[0.8rem]">
              {[
                ['Coffee Base', `${result.base.ml} ml ${result.base.label}`],
                ['Bean Species', `${result.bean.label} (${result.bean.notes})`],
                ['Mixer', result.liquid.ml ? `${result.liquid.ml} ml ${result.liquid.label}` : 'None (black)'],
                ['Finish', `${result.infusion.label} · ${result.serve.label}`],
              ].map(([k, v], i, arr) => (
                <div
                  key={k}
                  className={`flex justify-between gap-3 py-1.5 ${
                    i < arr.length - 1 ? 'border-b border-dashed gold-border' : ''
                  }`}
                >
                  <span className="text-ink-muted">{k}</span>
                  <span className="text-right font-medium text-ink">{v}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="gold-gradient gold-shadow inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-[0.74rem] font-medium uppercase tracking-[0.07em] text-white transition-transform hover:-translate-y-0.5"
              >
                <Copy className="h-3.5 w-3.5" /> Copy Recipe
              </button>
              <button
                type="button"
                onClick={handleSurprise}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border gold-border-strong bg-white px-4 py-2.5 text-[0.74rem] font-medium uppercase tracking-[0.07em] text-ink transition-colors hover:border-gold hover:text-gold-deep"
              >
                <Shuffle className="h-3.5 w-3.5 text-gold-deep" /> Inspire Me
              </button>
              <button
                type="button"
                onClick={handleDownloadCard}
                className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-full border gold-border bg-white px-4 py-2.5 text-[0.74rem] font-medium uppercase tracking-[0.07em] text-gold-deep transition-colors hover:border-gold hover:bg-gold-pale hover:text-ink"
              >
                <Download className="h-3.5 w-3.5" /> Download Letterpress Card (PNG)
              </button>
            </div>
          </aside>
        </div>

        {/* 8 Iconic Signature Combinations */}
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="font-serif text-[2rem] font-normal text-ink">
            Iconic Global <em className="italic text-gold-deep">Combinations</em>
          </h3>
          <span className="text-[0.84rem] text-ink-muted">
            Select any signature to load its exact build into the Pairing Lab
          </span>
        </div>

        <div className="mb-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SIGNATURE_COMBOS.map((combo) => (
            <article
              key={combo.id}
              className="flex flex-col gap-2.5 rounded-[14px] border gold-border bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-gold hover:shadow-[0_12px_28px_rgba(30,27,24,0.06)]"
            >
              <span className="text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                {combo.region}
              </span>
              <h4 className="font-serif text-[1.4rem] font-medium leading-tight text-ink">
                {combo.name}
              </h4>
              <div className="border-l-2 border-gold bg-pearl px-2.5 py-2 text-[0.77rem] leading-[1.45] text-ink-secondary">
                {combo.formula}
              </div>
              <p className="text-[0.8rem] leading-[1.52] text-ink-muted">{combo.desc}</p>
              <div className="mt-auto border-t gold-border pt-3">
                <button
                  type="button"
                  onClick={() => {
                    onChangeLab({ ...combo.labPreset });
                    document.getElementById('labSection')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    onNotify(`Loaded "${combo.name}" into Pairing Lab`);
                  }}
                  className="rounded-full border gold-border bg-pearl px-3.5 py-1.5 text-[0.72rem] font-medium text-gold-deep transition-colors hover:border-gold hover:bg-gold-pale hover:text-ink"
                >
                  Try in Lab →
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Food & Spice Pairing Matrix */}
        <div className="soft-card-shadow rounded-[22px] border gold-border bg-white p-6 sm:p-8">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-serif text-[2rem] font-normal text-ink">
              Table &amp; Spice <em className="italic text-gold-deep">Pairing Matrix</em>
            </h3>
            <span className="text-[0.84rem] text-ink-muted">
              Best foods and aromatics beside each coffee style
            </span>
          </div>

          <div
            className="mobile-pill-rail mb-6 gap-2 border-b gold-border pb-4"
            role="tablist"
            aria-label="Pairing categories"
          >
            {MATRIX_TABS.map((tab) => {
              const active = matrixTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMatrixTab(tab.id)}
                  className={`relative shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[0.76rem] font-medium transition-colors duration-200 sm:text-[0.78rem] ${
                    active
                      ? 'text-white'
                      : 'border gold-border bg-pearl text-ink-secondary hover:border-gold hover:text-gold-deep'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="matrix-tab-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="gold-gradient absolute inset-0 rounded-full shadow-[0_6px_18px_rgba(184,147,74,0.28)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={matrixTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {PAIRING_MATRIX[matrixTab].map((item) => (
                <article
                  key={item.food}
                  className="rounded-[14px] border gold-border bg-pearl p-5"
                >
                  <div className="mb-2 flex items-baseline justify-between gap-2">
                    <h4 className="font-serif text-[1.35rem] font-medium text-ink">{item.food}</h4>
                    <span className="whitespace-nowrap text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-gold-deep">
                      {item.coffee}
                    </span>
                  </div>
                  <p className="mb-3 text-[0.84rem] leading-[1.58] text-ink-secondary">{item.why}</p>
                  <p className="border-t border-dashed gold-border pt-2 text-[0.76rem] text-ink-muted">
                    <strong className="text-ink-secondary">Tip:</strong> {item.tip}
                  </p>
                </article>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
