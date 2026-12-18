import { memo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ScrollTextReveal } from './ScrollTextReveal';

interface IssueFix {
  id: string;
  label: string;
  cause: string;
  firstStep: string;
  fixes: Array<{ dial: string; action: string; detail: string }>;
}

const ISSUES: IssueFix[] = [
  {
    id: 'bitter',
    label: 'Too Bitter',
    cause: 'Over-extraction — water pulled out too many dry, astringent, woody compounds after all sugars dissolved.',
    firstStep: 'Grind slightly coarser (1–2 clicks) before changing anything else.',
    fixes: [
      { dial: 'Grind', action: 'Go Coarser', detail: 'Coarser grounds slow dissolution and sweeten the finish fast.' },
      { dial: 'Water Temp', action: 'Cool by 2–3°C', detail: 'Drop from 94°C to ~91°C for medium or dark roasts.' },
      { dial: 'Brew Time', action: 'Shorten by 15–20 s', detail: 'Stop espresso 3–4 s earlier or use slightly less contact time.' },
    ],
  },
  {
    id: 'sour',
    label: 'Too Sour',
    cause: 'Under-extraction — water rushed past too quickly or too cool, pulling sharp acids before caramel sweetness emerged.',
    firstStep: 'Grind slightly finer so water lingers long enough to unlock sweetness.',
    fixes: [
      { dial: 'Grind', action: 'Go Finer', detail: 'Increases surface area for rounder, honeyed extraction.' },
      { dial: 'Water Temp', action: 'Heat to 94–96°C', detail: 'Light roasts are dense and need hotter water to open fully.' },
      { dial: 'Brew Time', action: 'Extend Gently', detail: 'Add 15–30 s steep time on French Press or pull a slightly longer shot.' },
    ],
  },
  {
    id: 'watery',
    label: 'Watery / Weak',
    cause: 'Low coffee-to-water ratio or channeling — not enough soluble coffee body dissolved into the cup.',
    firstStep: 'Add 2–3 g more coffee per 250 ml (tighten ratio from 1:17 toward 1:15).',
    fixes: [
      { dial: 'Ratio', action: 'More Coffee', detail: 'Try 16 g coffee : 240 ml water for a richer syrupy body.' },
      { dial: 'Grind', action: 'Slightly Finer', detail: 'More contact prevents water slipping straight through the bed.' },
      { dial: 'Pour', action: 'Bloom Evenly', detail: 'Saturate every dry pocket in the first 40 s to stop channeling.' },
    ],
  },
  {
    id: 'flat',
    label: 'Flat / Dull',
    cause: 'Stale beans, overly hard/soft tap water, or drinking boiling-hot coffee before aromatics open up.',
    firstStep: 'Let the cup cool to 60–65°C and taste fresh-ground filtered water.',
    fixes: [
      { dial: 'Beans', action: 'Check Roast Date', detail: 'Peak sweetness shines 5–30 days after roast — grind right before brewing.' },
      { dial: 'Water', action: 'Use Filtered Water', detail: 'Coffee is 98% water; soft clean minerals lift floral aromatics dramatically.' },
      { dial: 'Swirl', action: 'Aerate Gently', detail: 'Give the carafe one quiet swirl to harmonize layered sweet & bright notes.' },
    ],
  },
];

export const TasteTroubleshooter = memo(function TasteTroubleshooter() {
  const [issueId, setIssueId] = useState('bitter');
  const current = ISSUES.find((i) => i.id === issueId) ?? ISSUES[0];

  return (
    <div id="troubleshooter" className="soft-card-shadow corner-frame scroll-mt-36 rounded-[22px] border gold-border-strong bg-white p-5 sm:p-8">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b gold-border pb-4">
        <div>
          <span className="eyebrow-rule mb-1.5 inline-flex items-center gap-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
            Dial-In Doctor
          </span>
          <ScrollTextReveal
            as="h3"
            text="Interactive Taste"
            accent="Troubleshooting"
            className="font-serif text-[clamp(1.85rem,3vw,2.4rem)] font-medium text-ink"
          />
        </div>
        <span className="text-[0.82rem] text-ink-muted">
          Tap how your cup tastes to see the exact fix
        </span>
      </div>

      {/* Symptom Selector Tabs */}
      <div className="mobile-pill-rail mb-6 gap-2" role="tablist" aria-label="Select cup taste issue">
        {ISSUES.map((issue) => {
          const active = issueId === issue.id;
          return (
            <button
              key={issue.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setIssueId(issue.id)}
              className={`relative shrink-0 whitespace-nowrap rounded-full px-5 py-2.5 text-[0.8rem] font-semibold transition-colors ${
                active
                  ? 'text-white'
                  : 'border gold-border bg-pearl text-ink-secondary hover:border-gold hover:text-gold-deep'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="trouble-tab-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="gold-gradient absolute inset-0 rounded-full shadow-[0_6px_16px_rgba(184,147,74,0.26)]"
                />
              )}
              <span className="relative z-10">{issue.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
          className="space-y-5"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[14px] border gold-border bg-pearl p-4.5">
              <span className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Why It Happened
              </span>
              <p className="mt-1.5 text-[0.88rem] leading-[1.6] text-ink-secondary">
                {current.cause}
              </p>
            </div>
            <div className="rounded-[14px] border gold-border-strong bg-gold-pale p-4.5">
              <span className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                Try This First
              </span>
              <p className="mt-1.5 font-serif text-[1.28rem] font-medium leading-snug text-ink">
                {current.firstStep}
              </p>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            {current.fixes.map((fix) => (
              <article key={fix.dial} className="rounded-[14px] border gold-border bg-pearl p-4.5">
                <span className="text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                  {fix.dial}
                </span>
                <h4 className="my-1 font-serif text-[1.35rem] font-medium text-ink">
                  {fix.action}
                </h4>
                <p className="text-[0.8rem] leading-[1.52] text-ink-muted">{fix.detail}</p>
              </article>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
});
