import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, MapPin } from 'lucide-react';
import { ORIGINS } from '../data/coffeeData';

interface OriginPin {
  originName: string;
  country: string;
  x: number;
  y: number;
  beanFilter: 'arabica' | 'robusta';
  harvest: string;
}

const ORIGIN_PINS: OriginPin[] = [
  { originName: 'Guatemala Antigua', country: 'Guatemala', x: 196, y: 174, beanFilter: 'arabica', harvest: 'Dec – Mar' },
  { originName: 'Colombia Huila', country: 'Colombia', x: 244, y: 214, beanFilter: 'arabica', harvest: 'Oct – Jan' },
  { originName: 'Brazil Santos', country: 'Brazil', x: 308, y: 268, beanFilter: 'arabica', harvest: 'May – Sep' },
  { originName: 'Ethiopia Yirgacheffe', country: 'Ethiopia', x: 526, y: 204, beanFilter: 'arabica', harvest: 'Oct – Jan' },
  { originName: 'Kenya AA', country: 'Kenya', x: 522, y: 230, beanFilter: 'arabica', harvest: 'Nov – Feb' },
  { originName: 'Yemen Mocha Matari', country: 'Yemen', x: 540, y: 180, beanFilter: 'arabica', harvest: 'Nov – Feb' },
  { originName: 'Sumatra Mandheling', country: 'Indonesia', x: 678, y: 230, beanFilter: 'arabica', harvest: 'Sep – May' },
  { originName: 'Vietnam Da Lat', country: 'Vietnam', x: 696, y: 182, beanFilter: 'robusta', harvest: 'Nov – Feb' },
];

export function CoffeeBeltMap() {
  const [selectedName, setSelectedName] = useState<string>('Ethiopia Yirgacheffe');
  const activePin = ORIGIN_PINS.find((p) => p.originName === selectedName) ?? ORIGIN_PINS[3];
  const origin = ORIGINS.find((o) => o.name === activePin.originName) ?? ORIGINS[0];

  return (
    <div className="soft-card-shadow corner-frame rounded-[22px] border gold-border bg-white p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-b gold-border pb-4">
        <div>
          <span className="eyebrow-rule mb-1.5 inline-flex items-center gap-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
            Interactive Atlas
          </span>
          <h3 className="font-serif text-[1.9rem] font-medium text-ink">
            The Global Coffee Belt
          </h3>
        </div>
        <span className="text-[0.82rem] text-ink-muted">
          23.5°N – 23.5°S · Click any gold pin to inspect harvest &amp; tasting notes
        </span>
      </div>

      <div className="grid items-center gap-7 lg:grid-cols-[1.35fr_0.65fr]">
        {/* Minimalist Hairline Gold World Map (swipeable on small phones so pins stay crisp!) */}
        <div>
          <p className="mb-2 text-[0.72rem] text-gold-deep sm:hidden">
            Swipe map sideways to inspect all 8 origin pins →
          </p>
          <div className="no-scrollbar overflow-x-auto rounded-[16px] border gold-border bg-pearl p-2.5 sm:p-3">
            <svg
              viewBox="0 0 880 390"
              className="h-auto w-full min-w-[540px]"
              role="img"
              aria-label="Interactive coffee belt world map with 8 origin pins"
            >
            {/* Coffee Belt equatorial tint band */}
            <rect x="0" y="140" width="880" height="145" fill="rgba(184,147,74,0.09)" />
            <line x1="0" y1="140" x2="880" y2="140" stroke="rgba(184,147,74,0.45)" strokeDasharray="5 6" strokeWidth="1" />
            <line x1="0" y1="212" x2="880" y2="212" stroke="rgba(184,147,74,0.28)" strokeWidth="0.9" />
            <line x1="0" y1="285" x2="880" y2="285" stroke="rgba(184,147,74,0.45)" strokeDasharray="5 6" strokeWidth="1" />

            <text x="14" y="133" fill="var(--accent-gold-deep)" fontSize="9.5" letterSpacing="0.14em">
              TROPIC OF CANCER · 23.5°N
            </text>
            <text x="14" y="299" fill="var(--accent-gold-deep)" fontSize="9.5" letterSpacing="0.14em">
              TROPIC OF CAPRICORN · 23.5°S
            </text>

            {/* Clean minimalist geometric continent silhouettes */}
            <g fill="var(--surface-card)" stroke="rgba(184,147,74,0.38)" strokeWidth="1.2" strokeLinejoin="round">
              {/* North & Central America */}
              <path d="M74 62 L182 52 L240 86 L220 116 L186 132 L176 164 L214 188 L228 206 L206 202 L166 174 L126 140 L90 104 Z" />
              {/* South America */}
              <path d="M228 204 L274 202 L322 232 L338 268 L302 316 L278 352 L258 346 L252 292 L226 244 Z" />
              {/* Europe */}
              <path d="M402 68 L482 60 L516 86 L498 118 L430 124 L396 106 Z" />
              {/* Africa */}
              <path d="M398 134 L478 130 L528 164 L544 198 L532 236 L500 288 L478 314 L452 288 L436 226 L396 198 L386 162 Z" />
              {/* Middle East & Asia */}
              <path d="M510 118 L560 92 L658 76 L760 88 L786 122 L738 158 L718 198 L692 204 L676 184 L640 184 L608 214 L588 188 L564 198 L532 184 L518 154 Z" />
              {/* Indonesia / Maritime SE Asia */}
              <path d="M664 226 L706 228 L722 240 L674 242 Z" />
              <path d="M726 232 L764 236 L758 248 L724 242 Z" />
              {/* Australia */}
              <path d="M708 278 L774 274 L800 310 L772 340 L716 334 L696 306 Z" />
            </g>

            {/* Interactive Origin Pins */}
            {ORIGIN_PINS.map((pin) => {
              const active = pin.originName === activePin.originName;
              return (
                <g
                  key={pin.originName}
                  transform={`translate(${pin.x}, ${pin.y})`}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${pin.originName}`}
                  onClick={() => setSelectedName(pin.originName)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedName(pin.originName);
                    }
                  }}
                >
                  {active && (
                    <circle r="15" fill="rgba(184,147,74,0.22)" stroke="var(--accent-gold)" strokeWidth="1" />
                  )}
                  <circle
                    r={active ? 7 : 5.5}
                    fill={active ? 'var(--accent-gold)' : 'var(--surface-card)'}
                    stroke="var(--accent-gold-deep)"
                    strokeWidth="2"
                  />
                  <text
                    x={pin.x > 640 ? -10 : 10}
                    y={4}
                    textAnchor={pin.x > 640 ? 'end' : 'start'}
                    fontSize={active ? '11.5' : '9.5'}
                    fontWeight={active ? 600 : 500}
                    fill={active ? 'var(--text-ink)' : 'var(--text-secondary)'}
                  >
                    {pin.country}
                  </text>
                </g>
              );
            })}
          </svg>
          </div>
        </div>

        {/* Selected Origin Dossier Card */}
        <article className="flex flex-col gap-4 rounded-[16px] border gold-border-strong bg-pearl p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
              <MapPin className="h-3.5 w-3.5" /> {origin.region}
            </span>
            <span className="rounded-full border gold-border-strong bg-gold-pale px-2.5 py-0.5 text-[0.68rem] font-medium text-gold-deep">
              {origin.process}
            </span>
          </div>

          <div>
            <h4 className="font-serif text-[2rem] font-medium leading-[1.08] text-ink">
              {origin.name}
            </h4>
            <p className="mt-2 text-[0.88rem] leading-[1.6] text-ink-secondary">
              Tasting profile: <strong className="font-medium text-ink">{origin.notes}</strong>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 border-y gold-border py-3.5 text-[0.8rem]">
            <div>
              <span className="block text-[0.64rem] uppercase tracking-[0.14em] text-ink-muted">
                Altitude
              </span>
              <span className="mt-0.5 block font-medium tabular-nums text-ink">{origin.altitude}</span>
            </div>
            <div>
              <span className="block text-[0.64rem] uppercase tracking-[0.14em] text-ink-muted">
                Main Harvest
              </span>
              <span className="mt-0.5 block font-medium text-ink">{activePin.harvest}</span>
            </div>
            <div className="col-span-2">
              <span className="block text-[0.64rem] uppercase tracking-[0.14em] text-ink-muted">
                Species Grown
              </span>
              <span className="mt-0.5 block font-medium text-ink">{origin.bean}</span>
            </div>
          </div>

          <Link
            to={`/atlas?bean=${activePin.beanFilter}`}
            className="gold-gradient gold-shadow inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[0.76rem] font-medium uppercase tracking-[0.07em] text-white"
          >
            Explore Matching Drinks <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </article>
      </div>
    </div>
  );
}
