import { memo, useMemo, useState } from 'react';
import { Minus, Moon, Plus, RotateCcw } from 'lucide-react';
import { ScrollTextReveal } from './ScrollTextReveal';

interface DrinkCaffeine {
  id: string;
  label: string;
  mg: number;
  note: string;
}

const CAFFEINE_ITEMS: DrinkCaffeine[] = [
  { id: 'espresso', label: 'Single Espresso', mg: 63, note: '30 ml' },
  { id: 'doppio', label: 'Doppio / Americano', mg: 126, note: '60 ml shot' },
  { id: 'flat-white', label: 'Flat White / Cortado', mg: 120, note: 'double ristretto' },
  { id: 'latte', label: 'Latte / Cappuccino', mg: 95, note: '1–2 shots' },
  { id: 'v60', label: 'Pour-Over (V60)', mg: 140, note: '250 ml' },
  { id: 'cold-brew', label: 'Cold Brew', mg: 165, note: '250 ml' },
  { id: 'tonic', label: 'Espresso Tonic', mg: 126, note: 'double shot' },
  { id: 'turkish', label: 'Turkish Coffee', mg: 115, note: '70 ml ibrik' },
  { id: 'decaf', label: 'Decaf Pour', mg: 5, note: '240 ml' },
];

const DAILY_LIMIT = 400;

function formatTime12(hour: number, minute: number): string {
  const wrapped = ((hour % 24) + 24) % 24;
  const period = wrapped >= 12 ? 'PM' : 'AM';
  const h12 = wrapped % 12 || 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${period}`;
}

export const CaffeineCalculator = memo(function CaffeineCalculator() {
  const [counts, setCounts] = useState<Record<string, number>>({
    'flat-white': 1,
    v60: 1,
  });
  const [bedtime, setBedtime] = useState('23:00');

  const totalMg = useMemo(
    () =>
      CAFFEINE_ITEMS.reduce((sum, item) => sum + (counts[item.id] ?? 0) * item.mg, 0),
    [counts]
  );

  const pct = Math.min(100, Math.round((totalMg / DAILY_LIMIT) * 100));
  const remaining = Math.max(0, DAILY_LIMIT - totalMg);

  const cutoffDisplay = useMemo(() => {
    const [hStr, mStr] = bedtime.split(':');
    const h = Number(hStr);
    const m = Number(mStr);
    if (Number.isNaN(h) || Number.isNaN(m)) return '2:30 PM';
    // 8.5 hours before target bedtime balances ~5–6h half-life for deeper sleep
    const totalMin = h * 60 + m - 510;
    const wrapped = ((totalMin % 1440) + 1440) % 1440;
    return formatTime12(Math.floor(wrapped / 60), wrapped % 60);
  }, [bedtime]);

  const statusText =
    totalMg === 0
      ? 'Zero caffeine logged today — clear runway ahead.'
      : totalMg <= 240
        ? 'Comfortably balanced — room for an afternoon cup before cutoff.'
        : totalMg <= 400
          ? 'Near the daily sweet spot — consider decaf or herbal tea after cutoff.'
          : 'Above the 400 mg adult guideline — switch to water & decaf for the rest of the day.';

  const barColor =
    totalMg > 400 ? '#B85A3A' : totalMg > 300 ? '#C98A3A' : undefined;

  const adjust = (id: string, delta: number) => {
    setCounts((prev) => {
      const nextVal = Math.max(0, (prev[id] ?? 0) + delta);
      const copy = { ...prev };
      if (nextVal === 0) delete copy[id];
      else copy[id] = nextVal;
      return copy;
    });
  };

  return (
    <div id="caffeine-calc" className="soft-card-shadow corner-frame scroll-mt-36 rounded-[22px] border gold-border-strong bg-white p-5 sm:p-8">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b gold-border pb-4">
        <div>
          <span className="eyebrow-rule mb-1.5 inline-flex items-center gap-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
            Daily Wellness Tool
          </span>
          <ScrollTextReveal
            as="h3"
            text="Caffeine &"
            accent="Sleep Cutoff Calculator"
            className="font-serif text-[clamp(1.85rem,3vw,2.4rem)] font-medium text-ink"
          />
        </div>
        <button
          type="button"
          onClick={() => setCounts({})}
          className="inline-flex items-center gap-1.5 rounded-full border gold-border bg-pearl px-3.5 py-1.5 text-[0.72rem] font-medium text-ink-muted hover:border-gold hover:text-ink"
        >
          <RotateCcw className="h-3 w-3" /> Reset Day
        </button>
      </div>

      <div className="grid gap-7 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Drink Tap Grid */}
        <div className="grid gap-2.5 sm:grid-cols-3">
          {CAFFEINE_ITEMS.map((item) => {
            const count = counts[item.id] ?? 0;
            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between gap-2.5 rounded-[14px] border p-3.5 transition-colors ${
                  count > 0 ? 'border-gold bg-gold-pale' : 'gold-border bg-pearl'
                }`}
              >
                <div>
                  <div className="text-[0.84rem] font-semibold leading-snug text-ink">
                    {item.label}
                  </div>
                  <div className="mt-0.5 text-[0.71rem] tabular-nums text-ink-muted">
                    {item.mg} mg · {item.note}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-label={`Remove one ${item.label}`}
                    onClick={() => adjust(item.id, -1)}
                    disabled={count === 0}
                    className="grid h-7 w-7 place-items-center rounded-full border gold-border bg-white text-ink disabled:opacity-35"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="font-serif text-[1.25rem] font-semibold tabular-nums text-ink">
                    {count}
                  </span>
                  <button
                    type="button"
                    aria-label={`Add one ${item.label}`}
                    onClick={() => adjust(item.id, 1)}
                    className="grid h-7 w-7 place-items-center rounded-full border border-gold bg-gold text-white"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Gauge & Sleep Cutoff Summary */}
        <div className="cup-stage flex flex-col justify-between gap-5 rounded-[16px] border gold-border p-5 sm:p-6">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                Today’s Total
              </span>
              <span className="text-[0.76rem] tabular-nums text-ink-muted">
                Goal ≤ {DAILY_LIMIT} mg
              </span>
            </div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="font-serif text-[3rem] font-medium leading-none tabular-nums text-ink">
                {totalMg}
              </span>
              <span className="text-[0.9rem] font-medium text-ink-muted">mg</span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full border gold-border bg-white">
              <div
                className={`h-full rounded-full transition-all duration-300 ${barColor ? '' : 'gold-gradient'}`}
                style={{
                  width: `${pct}%`,
                  backgroundColor: barColor,
                }}
              />
            </div>

            <p className="mt-2.5 text-[0.8rem] leading-[1.52] text-ink-secondary">{statusText}</p>
          </div>

          <div className="rounded-[12px] border gold-border bg-white p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label
                htmlFor="bedtimeInput"
                className="inline-flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-gold-deep"
              >
                <Moon className="h-3.5 w-3.5" /> Target Bedtime
              </label>
              <input
                id="bedtimeInput"
                type="time"
                value={bedtime}
                onChange={(e) => setBedtime(e.target.value)}
                className="rounded-full border gold-border-strong bg-pearl px-3 py-1 text-[0.8rem] font-medium tabular-nums text-ink"
              />
            </div>
            <div className="flex items-baseline justify-between border-t border-dashed gold-border pt-2.5">
              <span className="text-[0.78rem] text-ink-muted">Last cup cutoff</span>
              <span className="font-serif text-[1.6rem] font-semibold tabular-nums text-ink">
                {cutoffDisplay}
              </span>
            </div>
            <div className="mt-1 flex items-baseline justify-between text-[0.74rem] text-ink-muted">
              <span>Remaining budget</span>
              <span className="font-semibold tabular-nums text-gold-deep">
                {remaining} mg (~{Math.floor(remaining / 63)} single shots)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
